import { GoogleGenAI } from '@google/genai';
import type { GenerateStream } from './stream-with-fallback';

let client: GoogleGenAI | null = null;

/**
 * Gemini-backed `GenerateStream`. The client is created lazily so importing
 * this module never throws, and a missing key surfaces as a normal error that
 * the route turns into a 503.
 */
export const geminiGenerate: GenerateStream = async ({
  model,
  contents,
  systemInstruction,
}) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set');
  }

  client ??= new GoogleGenAI({ apiKey });

  return client.models.generateContentStream({
    model,
    contents,
    config: systemInstruction ? { systemInstruction } : undefined,
  });
};
