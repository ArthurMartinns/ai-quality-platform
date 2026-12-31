
import { groq, model } from "../config/groq";
import { LLMError } from "../errors/llm.error";

import type {
  RequirementAnalysis,
} from "../schemas/requirement.schema";

import {
  REQUIREMENT_SYSTEM_PROMPT,
  REQUIREMENT_EXAMPLE,
} from "../prompts/requirement.prompts";
import { parseRequirement } from "../utils/parse-requirements";

function buildRequest(requirement: string) {
  return {
    model,
    messages: [
      {
        role: "system" as const,
        content: REQUIREMENT_SYSTEM_PROMPT,
      },
      {
        role: "user" as const,
        content: REQUIREMENT_EXAMPLE.input,
      },
      {
        role: "assistant" as const,
        content: REQUIREMENT_EXAMPLE.output,
      },
      {
        role: "user" as const,
        content: requirement,
      },
    ],
    response_format: {
      type: "json_object" as const,
    },
    temperature: 0.2,
    max_completion_tokens: 3000,
  };
}

export async function analyzeRequirement(
  requirement: string
): Promise<RequirementAnalysis> {
  try {
    const response = await groq.chat.completions.create(
      buildRequest(requirement)
    );

    const choice = response.choices[0];

    if (!choice) {
      throw new LLMError("EMPTY_RESPONSE", "O modelo não retornou uma resposta.");
    }

    if (choice.finish_reason !== "stop") {
      throw new LLMError(
        "INCOMPLETE_RESPONSE",
        `Geração interrompida: ${choice?.finish_reason}`
      );
    }

    return parseRequirement(choice.message.content);

  } catch (error) {
    if (error instanceof LLMError) {
      throw error;
    }

    throw new LLMError(
      "PROVIDER_ERROR",
      "Falha na comunicação com o provedor de IA.",
      error
    );
  }
}

export async function analyzeRequirementStream(
  requirement: string,
  onChunk: (content: string) => void
): Promise<RequirementAnalysis> {
  try {
    const stream = await groq.chat.completions.create({
      ...buildRequest(requirement),
      stream: true,
    });

    let fullContent = "";
    let finishReason: string | null = null;

    for await (const chunk of stream) {
      const choice = chunk.choices[0];
      const content = choice?.delta?.content ?? "";

      if (content) {
        fullContent += content;
        onChunk(content);
      }

      if (choice?.finish_reason) {
        finishReason = choice.finish_reason;
      }
    }

    if (!fullContent.trim() && finishReason === null) {
      throw new LLMError("EMPTY_RESPONSE", "O modelo não retornou uma resposta.");
    }

    if (finishReason !== "stop") {
      throw new LLMError(
        "INCOMPLETE_RESPONSE",
        `Streaming interrompido: ${finishReason}`
      );
    }

    return parseRequirement(fullContent);

  } catch (error) {
    if (error instanceof LLMError) {
      throw error;
    }

    throw new LLMError(
      "PROVIDER_ERROR",
      "Falha durante o Streaming.",
      error
    );
  }
}
