
import { groq, model } from "./config/groq";

async function main() {
  const stream = await groq.chat.completions.create({
    model,
    messages: [
      {
        role: "system",
        content: "Você é um especialista em qualidade de software.",
      },
      {
        role: "user",
        content: "Explique a importância dos testes automatizados.",
      },
    ],
    stream: true,
    temperature: 0.3,
    max_completion_tokens: 1000,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content ?? "";

    process.stdout.write(content);
  }

  process.stdout.write("\n");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
