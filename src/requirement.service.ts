import { groq, model } from "./groq";

export async function analyzeRequirement(requirement: string) {
  const response = await groq.chat.completions.create({
    model,
    messages: [
      {
        role: "system",
        content: `
          Você é um especialista em qualidade de software.
          Analise o requisito apresentado e identifique:
          - Ambiguidades;
          - Informações ausentes;
          - Possíveis inconsistências;
          - Sugestões de melhoria.

          Não invente regras de negócio.
          Responda em português de forma objetiva.
        `,
      },
      {
        role: "user",
        content: requirement,
      },
    ],
    temperature: 0.2,
    max_completion_tokens: 1500,
  });

  return response.choices[0]?.message.content;
}
