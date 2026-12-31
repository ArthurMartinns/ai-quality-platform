
import { LLMError } from "../errors/llm.error";

import {
  RequirementAnalysisSchema,
  type RequirementAnalysis,
} from "../schemas/requirement.schema";

export function parseRequirement(
  content: string | null | undefined
): RequirementAnalysis {
  if (!content?.trim()) {
    throw new LLMError(
      "EMPTY_RESPONSE",
      "O modelo retornou uma resposta vazia."
    );
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(content);
  } catch (error) {
    throw new LLMError(
      "INVALID_JSON",
      "O modelo retornou um JSON inválido.",
      error
    );
  }

  const result = RequirementAnalysisSchema.safeParse(parsed);

  if (!result.success) {
    throw new LLMError(
      "INVALID_SCHEMA",
      "A resposta não respeita o schema esperado.",
      result.error
    );
  }

  return result.data;
}
