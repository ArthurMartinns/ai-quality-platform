
export type LLMErrorCode =
  | "EMPTY_RESPONSE"
  | "INVALID_JSON"
  | "INVALID_SCHEMA"
  | "INCOMPLETE_RESPONSE"
  | "PROVIDER_ERROR";

export class LLMError extends Error {
  constructor( public readonly code: LLMErrorCode, message: string, cause?: unknown ) {
    super(message, { cause });
    this.name = "LLMError";
  }
}
