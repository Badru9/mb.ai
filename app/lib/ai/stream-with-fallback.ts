/**
 * Provider-agnostic streaming with model fallback.
 *
 * Why this design?
 * - The provider call is injected (`generate`), so the fallback logic can be
 *   unit-tested without network access or an API key.
 * - A model only "wins" once it has produced its first chunk. Some providers
 *   accept the request and fail on the first read (quota, safety, overload);
 *   waiting for that first chunk lets us still fall back before any bytes
 *   have reached the client. Errors after that point cannot be retried,
 *   because part of the answer has already been sent.
 * - The output stream is pull-based, so a slow or disconnected client applies
 *   backpressure / cancels the upstream generator instead of buffering it.
 */

export interface ContentPart {
  text: string;
}

export interface ContentTurn {
  role: 'user' | 'model';
  parts: ContentPart[];
}

export interface StreamChunk {
  text?: string;
}

export interface GenerateRequest {
  model: string;
  contents: ContentTurn[];
  systemInstruction?: string;
}

export type GenerateStream = (
  request: GenerateRequest,
) => Promise<AsyncIterable<StreamChunk>>;

export interface ModelFailure {
  model: string;
  error: unknown;
}

export class AllModelsFailedError extends Error {
  constructor(readonly failures: readonly ModelFailure[]) {
    super(
      `All ${failures.length} model(s) failed: ${failures
        .map((f) => f.model)
        .join(', ')}`,
    );
    this.name = 'AllModelsFailedError';
  }
}

export interface StreamWithFallbackOptions {
  models: readonly string[];
  contents: ContentTurn[];
  systemInstruction?: string;
  generate: GenerateStream;
  onFallback?: (failure: ModelFailure) => void;
}

export interface StreamWithFallbackResult {
  model: string;
  stream: ReadableStream<Uint8Array>;
}

export async function streamWithFallback({
  models,
  contents,
  systemInstruction,
  generate,
  onFallback,
}: StreamWithFallbackOptions): Promise<StreamWithFallbackResult> {
  if (models.length === 0) {
    throw new AllModelsFailedError([]);
  }

  const failures: ModelFailure[] = [];

  for (const model of models) {
    try {
      const iterable = await generate({ model, contents, systemInstruction });
      const iterator = iterable[Symbol.asyncIterator]();
      const first = await iterator.next();
      return { model, stream: toByteStream(first, iterator) };
    } catch (error) {
      const failure = { model, error };
      failures.push(failure);
      onFallback?.(failure);
    }
  }

  throw new AllModelsFailedError(failures);
}

function toByteStream(
  first: IteratorResult<StreamChunk>,
  iterator: AsyncIterator<StreamChunk>,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let pending: IteratorResult<StreamChunk> | null = first;

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      // Skip empty chunks so every pull either enqueues bytes or closes.
      for (;;) {
        const result: IteratorResult<StreamChunk> =
          pending ?? (await iterator.next());
        pending = null;

        if (result.done) {
          controller.close();
          return;
        }

        const text = result.value.text;
        if (text) {
          controller.enqueue(encoder.encode(text));
          return;
        }
      }
    },
    async cancel(reason) {
      await iterator.return?.(reason);
    },
  });
}
