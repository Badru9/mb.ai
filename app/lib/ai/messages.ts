import type { ContentTurn } from './stream-with-fallback';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const CHAT_LIMITS = {
  maxMessages: 30,
  maxMessageChars: 4_000,
  maxTotalChars: 20_000,
} as const;

export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

/**
 * Validate an untrusted `/api/chat` request body.
 * Limits keep a public endpoint from burning the API quota with huge prompts.
 */
export function parseChatRequest(body: unknown): ParseResult<ChatMessage[]> {
  if (typeof body !== 'object' || body === null || !('messages' in body)) {
    return { ok: false, error: 'Body harus berisi field "messages".' };
  }

  const { messages } = body as { messages: unknown };

  if (!Array.isArray(messages) || messages.length === 0) {
    return { ok: false, error: '"messages" harus berupa array yang tidak kosong.' };
  }

  if (messages.length > CHAT_LIMITS.maxMessages) {
    return {
      ok: false,
      error: `Maksimal ${CHAT_LIMITS.maxMessages} pesan per permintaan.`,
    };
  }

  const parsed: ChatMessage[] = [];
  let totalChars = 0;

  for (const [index, raw] of messages.entries()) {
    if (typeof raw !== 'object' || raw === null) {
      return { ok: false, error: `Pesan ke-${index + 1} tidak valid.` };
    }

    const { role, content } = raw as { role?: unknown; content?: unknown };

    if (role !== 'user' && role !== 'assistant') {
      return {
        ok: false,
        error: `Pesan ke-${index + 1}: role harus "user" atau "assistant".`,
      };
    }

    if (typeof content !== 'string' || content.trim().length === 0) {
      return { ok: false, error: `Pesan ke-${index + 1}: content kosong.` };
    }

    if (content.length > CHAT_LIMITS.maxMessageChars) {
      return {
        ok: false,
        error: `Pesan ke-${index + 1} melebihi ${CHAT_LIMITS.maxMessageChars} karakter.`,
      };
    }

    totalChars += content.length;
    parsed.push({ role, content });
  }

  if (totalChars > CHAT_LIMITS.maxTotalChars) {
    return {
      ok: false,
      error: `Total percakapan melebihi ${CHAT_LIMITS.maxTotalChars} karakter.`,
    };
  }

  if (parsed[parsed.length - 1].role !== 'user') {
    return { ok: false, error: 'Pesan terakhir harus dari user.' };
  }

  return { ok: true, value: parsed };
}

/** Map frontend roles to the Gemini wire format (`assistant` -> `model`). */
export function toGeminiContents(messages: readonly ChatMessage[]): ContentTurn[] {
  return messages.map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }],
  }));
}
