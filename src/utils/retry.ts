
import { LLMError } from "../errors/llm.error";

const RETRYABLE_ERRORS = new Set([
  "EMPTY_RESPONSE",
  "INVALID_JSON",
  "INVALID_SCHEMA",
]);

export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 2
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await operation();

    } catch (error) {
      const retryable =
        error instanceof LLMError &&
        RETRYABLE_ERRORS.has(error.code);

      if (!retryable || attempt >= maxRetries) {
        throw error;
      }

      const delay =
        1000 * 2 ** attempt +
        Math.random() * 250;

      console.warn(
        `Falha na geração. Retry ${attempt + 1}/${maxRetries}`
      );

      await new Promise((resolve) =>
        setTimeout(resolve, delay)
      );
    }
  }
}
