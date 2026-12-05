export const GEMINI_MODEL = {
  gemini3: 'gemini-3-flash-preview',
  gemini3pro: 'gemini-3.1-pro-preview',
  gemini2: 'gemini-2.5-flash',
} as const;

export type GeminiModel = (typeof GEMINI_MODEL)[keyof typeof GEMINI_MODEL];

// Urutan prioritas model untuk fallback.
// Jika model pertama gagal (token habis / rate limit), akan dicoba model berikutnya.
export const GEMINI_MODEL_FALLBACK_ORDER: readonly GeminiModel[] = [
  GEMINI_MODEL.gemini2,
  GEMINI_MODEL.gemini3,
  GEMINI_MODEL.gemini3pro,
];
