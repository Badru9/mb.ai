import { describe, expect, test } from 'bun:test';
import { createChatHandler, isAllowedOrigin } from '@/app/lib/ai/chat-handler';
import type { GenerateStream, StreamChunk } from '@/app/lib/ai/stream-with-fallback';

const URL_ = 'https://badrudev.vercel.app/api/chat';

async function* chunks(...texts: string[]): AsyncGenerator<StreamChunk> {
  for (const text of texts) yield { text };
}

const okGenerate: GenerateStream = async () => chunks('Halo ', 'Badru');
const failingGenerate: GenerateStream = async () => {
  throw new Error('rate limited');
};

function request(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(URL_, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const validBody = { messages: [{ role: 'user', content: 'halo' }] };

const handler = (generate: GenerateStream) =>
  createChatHandler({ generate, models: ['m1', 'm2'], systemInstruction: 'sys' });

describe('POST /api/chat', () => {
  test('streams the model answer as plain text', async () => {
    const res = await handler(okGenerate)(request(validBody));

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/plain');
    expect(res.headers.get('x-model')).toBe('m1');
    expect(await res.text()).toBe('Halo Badru');
  });

  test('returns 400 for invalid JSON', async () => {
    const res = await handler(okGenerate)(request('{not json'));

    expect(res.status).toBe(400);
  });

  test('returns 400 for an invalid conversation', async () => {
    const res = await handler(okGenerate)(request({ messages: [] }));

    expect(res.status).toBe(400);
    expect((await res.json()) as { error: string }).toHaveProperty('error');
  });

  test('returns 503 when every model fails', async () => {
    const res = await handler(failingGenerate)(request(validBody));

    expect(res.status).toBe(503);
  });

  test('returns 403 for a cross-site browser request', async () => {
    const res = await handler(okGenerate)(
      request(validBody, { Origin: 'https://evil.example' }),
    );

    expect(res.status).toBe(403);
  });
});

describe('isAllowedOrigin', () => {
  test('allows same-origin requests', () => {
    expect(isAllowedOrigin(request(validBody, { Origin: 'https://badrudev.vercel.app' }))).toBe(true);
  });

  test('allows requests without an Origin header', () => {
    expect(isAllowedOrigin(request(validBody))).toBe(true);
  });

  test('rejects malformed origins', () => {
    expect(isAllowedOrigin(request(validBody, { Origin: 'not a url' }))).toBe(false);
  });
});
