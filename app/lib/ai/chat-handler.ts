import { parseChatRequest, toGeminiContents } from './messages';
import {
  AllModelsFailedError,
  streamWithFallback,
  type GenerateStream,
  type ModelFailure,
} from './stream-with-fallback';

export interface ChatHandlerDeps {
  generate: GenerateStream;
  models: readonly string[];
  systemInstruction: string;
  /** Called when a model fails and the next one is tried. */
  onFallback?: (failure: ModelFailure) => void;
}

const jsonError = (status: number, error: string): Response =>
  Response.json({ error }, { status });

/**
 * Browsers always send `Origin` on cross-site POSTs. Rejecting foreign
 * origins stops other websites from spending this site's Gemini quota.
 * Requests without `Origin` (curl, server-to-server) are allowed; a real
 * rate limit is still needed before the endpoint gets public traffic.
 */
export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (origin === null) return true;

  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

/**
 * Builds the POST handler for `/api/chat`. Dependencies are injected so the
 * handler can be tested without Next.js, the network, or an API key.
 */
export function createChatHandler(deps: ChatHandlerDeps) {
  return async function POST(request: Request): Promise<Response> {
    if (!isAllowedOrigin(request)) {
      return jsonError(403, 'Origin tidak diizinkan.');
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonError(400, 'Body harus berupa JSON yang valid.');
    }

    const parsed = parseChatRequest(body);
    if (!parsed.ok) {
      return jsonError(400, parsed.error);
    }

    try {
      const { model, stream } = await streamWithFallback({
        models: deps.models,
        contents: toGeminiContents(parsed.value),
        systemInstruction: deps.systemInstruction,
        generate: deps.generate,
        onFallback: deps.onFallback,
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Model': model,
        },
      });
    } catch (error) {
      if (error instanceof AllModelsFailedError) {
        console.error('[api/chat] all models failed', error.failures);
        return jsonError(503, 'Layanan AI sedang tidak tersedia. Coba lagi nanti.');
      }
      throw error;
    }
  };
}
