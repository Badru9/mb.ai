import { createChatHandler } from '@/app/lib/ai/chat-handler';
import { geminiGenerate } from '@/app/lib/ai/gemini';
import { SITE_ASSISTANT_PROMPT } from '@/app/lib/ai/prompts';
import { GEMINI_MODEL_FALLBACK_ORDER } from '@/app/lib/constants';

export const POST = createChatHandler({
  generate: geminiGenerate,
  models: GEMINI_MODEL_FALLBACK_ORDER,
  systemInstruction: SITE_ASSISTANT_PROMPT,
  onFallback: ({ model, error }) =>
    console.warn(
      `[api/chat] model ${model} failed, trying next`,
      error instanceof Error ? error.message : error,
    ),
});
