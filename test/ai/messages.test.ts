import { describe, expect, test } from 'bun:test';
import {
  CHAT_LIMITS,
  parseChatRequest,
  toGeminiContents,
} from '@/app/lib/ai/messages';

const user = (content: string) => ({ role: 'user', content });
const assistant = (content: string) => ({ role: 'assistant', content });

describe('parseChatRequest', () => {
  test('accepts a valid conversation that ends with the user', () => {
    const result = parseChatRequest({
      messages: [user('halo'), assistant('hai'), user('apa kabar?')],
    });

    expect(result).toEqual({
      ok: true,
      value: [
        { role: 'user', content: 'halo' },
        { role: 'assistant', content: 'hai' },
        { role: 'user', content: 'apa kabar?' },
      ],
    });
  });

  test('drops unknown fields from each message', () => {
    const result = parseChatRequest({ messages: [{ ...user('hi'), extra: 1 }] });

    expect(result).toEqual({ ok: true, value: [{ role: 'user', content: 'hi' }] });
  });

  test.each([
    ['null body', null],
    ['string body', 'halo'],
    ['missing messages', {}],
    ['messages not an array', { messages: 'halo' }],
    ['empty messages', { messages: [] }],
    ['non-object message', { messages: ['halo'] }],
    ['unknown role', { messages: [{ role: 'system', content: 'x' }] }],
    ['blank content', { messages: [user('   ')] }],
    ['non-string content', { messages: [{ role: 'user', content: 42 }] }],
    ['last message from assistant', { messages: [user('a'), assistant('b')] }],
  ])('rejects %s', (_label, body) => {
    expect(parseChatRequest(body).ok).toBe(false);
  });

  test('rejects too many messages', () => {
    const messages = Array.from({ length: CHAT_LIMITS.maxMessages + 1 }, () => user('x'));

    expect(parseChatRequest({ messages }).ok).toBe(false);
  });

  test('rejects a single message over the per-message limit', () => {
    const long = 'x'.repeat(CHAT_LIMITS.maxMessageChars + 1);

    expect(parseChatRequest({ messages: [user(long)] }).ok).toBe(false);
  });

  test('rejects a conversation over the total limit', () => {
    const perMessage = CHAT_LIMITS.maxMessageChars;
    const count = Math.ceil(CHAT_LIMITS.maxTotalChars / perMessage) + 1;
    const messages = Array.from({ length: count }, () => user('x'.repeat(perMessage)));

    expect(parseChatRequest({ messages }).ok).toBe(false);
  });
});

describe('toGeminiContents', () => {
  test('maps assistant to model and wraps content in parts', () => {
    expect(
      toGeminiContents([
        { role: 'user', content: 'a' },
        { role: 'assistant', content: 'b' },
      ]),
    ).toEqual([
      { role: 'user', parts: [{ text: 'a' }] },
      { role: 'model', parts: [{ text: 'b' }] },
    ]);
  });
});
