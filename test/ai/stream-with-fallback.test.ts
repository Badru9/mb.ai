import { describe, expect, test } from 'bun:test';
import {
  AllModelsFailedError,
  streamWithFallback,
  type GenerateStream,
  type ModelFailure,
  type StreamChunk,
} from '@/app/lib/ai/stream-with-fallback';

const contents = [{ role: 'user' as const, parts: [{ text: 'halo' }] }];

async function* chunks(...texts: (string | undefined)[]): AsyncGenerator<StreamChunk> {
  for (const text of texts) yield { text };
}

async function* failOnFirstRead(): AsyncGenerator<StreamChunk> {
  throw new Error('quota exceeded');
}

/** Build a fake provider from a per-model behaviour table. */
function fakeGenerate(
  behaviour: Record<string, () => AsyncIterable<StreamChunk>>,
): { generate: GenerateStream; calls: string[] } {
  const calls: string[] = [];
  const generate: GenerateStream = async ({ model }) => {
    calls.push(model);
    const make = behaviour[model];
    if (!make) throw new Error(`model ${model} unavailable`);
    return make();
  };
  return { generate, calls };
}

const readAll = (stream: ReadableStream<Uint8Array>) => new Response(stream).text();

describe('streamWithFallback', () => {
  test('streams every chunk from the first model when it succeeds', async () => {
    const { generate, calls } = fakeGenerate({ a: () => chunks('Halo', ', ', 'dunia') });

    const result = await streamWithFallback({ models: ['a', 'b'], contents, generate });

    expect(result.model).toBe('a');
    expect(await readAll(result.stream)).toBe('Halo, dunia');
    expect(calls).toEqual(['a']);
  });

  test('falls back when the request itself is rejected', async () => {
    const { generate, calls } = fakeGenerate({ b: () => chunks('dari b') });
    const failures: ModelFailure[] = [];

    const result = await streamWithFallback({
      models: ['a', 'b'],
      contents,
      generate,
      onFallback: (f) => failures.push(f),
    });

    expect(result.model).toBe('b');
    expect(await readAll(result.stream)).toBe('dari b');
    expect(calls).toEqual(['a', 'b']);
    expect(failures.map((f) => f.model)).toEqual(['a']);
  });

  test('falls back when the model fails on its first chunk', async () => {
    const { generate } = fakeGenerate({ a: failOnFirstRead, b: () => chunks('ok') });

    const result = await streamWithFallback({ models: ['a', 'b'], contents, generate });

    expect(result.model).toBe('b');
    expect(await readAll(result.stream)).toBe('ok');
  });

  test('skips empty and undefined chunks', async () => {
    const { generate } = fakeGenerate({ a: () => chunks('', 'x', undefined, '', 'y') });

    const result = await streamWithFallback({ models: ['a'], contents, generate });

    expect(await readAll(result.stream)).toBe('xy');
  });

  test('handles a model that finishes without any text', async () => {
    const { generate } = fakeGenerate({ a: () => chunks() });

    const result = await streamWithFallback({ models: ['a'], contents, generate });

    expect(await readAll(result.stream)).toBe('');
  });

  test('throws AllModelsFailedError listing every failed model', async () => {
    const { generate } = fakeGenerate({ b: failOnFirstRead });

    const attempt = streamWithFallback({ models: ['a', 'b'], contents, generate });

    await expect(attempt).rejects.toBeInstanceOf(AllModelsFailedError);
    const error = (await attempt.catch((e: unknown) => e)) as AllModelsFailedError;
    expect(error.failures.map((f) => f.model)).toEqual(['a', 'b']);
  });

  test('throws when no models are configured', async () => {
    const { generate } = fakeGenerate({});

    await expect(
      streamWithFallback({ models: [], contents, generate }),
    ).rejects.toBeInstanceOf(AllModelsFailedError);
  });

  test('cancelling the stream stops the upstream generator', async () => {
    let finalized = false;
    async function* endless(): AsyncGenerator<StreamChunk> {
      try {
        for (;;) yield { text: 'x' };
      } finally {
        finalized = true;
      }
    }
    const { generate } = fakeGenerate({ a: endless });

    const { stream } = await streamWithFallback({ models: ['a'], contents, generate });
    const reader = stream.getReader();
    await reader.read();
    await reader.cancel();

    expect(finalized).toBe(true);
  });

  test('passes model, contents and system instruction to the provider', async () => {
    const seen: unknown[] = [];
    const generate: GenerateStream = async (request) => {
      seen.push(request);
      return chunks('ok');
    };

    await streamWithFallback({ models: ['a'], contents, systemInstruction: 'sys', generate });

    expect(seen).toEqual([{ model: 'a', contents, systemInstruction: 'sys' }]);
  });
});
