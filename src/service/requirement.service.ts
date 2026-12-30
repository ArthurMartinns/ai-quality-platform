import { groq, model } from "../config/groq";
import {
  REQUIREMENT_EXAMPLE,
  REQUIREMENT_SYSTEM_PROMPT,
} from "../prompts/requirement.prompts";
import {
  RequirementAnalysis,
  RequirementAnalysisSchema,
} from "../schemas/requirement.schema";


export async function analyzeRequirementStream(
  requirement: string,
  onChunk: (content: string) => void
): Promise<RequirementAnalysis> {

  const stream = await groq.chat.completions.create({
    model,
    messages: [
      {
        role: "system",
        content: `${REQUIREMENT_SYSTEM_PROMPT} Retorne exclusivamente um objeto JSON válido, sem markdown ou texto adicional.`,
      },
      {
        role: "user",
        content: REQUIREMENT_EXAMPLE.input,
      },
      {
        role: "assistant",
        content: REQUIREMENT_EXAMPLE.output,
      },
      {
        role: "user",
        content: requirement,
      },
    ],
    response_format: {
      type: "json_object",
    },
    temperature: 0.2,
    max_completion_tokens: 1500,
    stream: true,
  });

  let fullContent = "";

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content ?? "";

    if (content) {
      fullContent += content;
      onChunk(content);
    }
  }

  if (!fullContent.trim()) {
    throw new Error("O modelo retornou uma resposta vazia.");
  }

  const parsed = JSON.parse(fullContent);

  return RequirementAnalysisSchema.parse(parsed);
}
