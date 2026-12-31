import { analyzeRequirement } from "./service/requirement.service";
import { withRetry } from "./utils/retry";
import { LLMError } from "./errors/llm.error";

async function main() {
  const requirement =
    "O sistema deverá permitir que o cliente solicite o cancelamento de uma compra.";

  console.log("Requisito:", requirement);
  console.log("\nGerando análise...\n");

  const analysis = await withRetry(
    () => analyzeRequirement(requirement),
    2
  );

  console.log(JSON.stringify(analysis, null, 2));
  console.log("\nAnálise validada com sucesso!");
}

main().catch((error: unknown) => {
  if (error instanceof LLMError) {
    console.error(`[${error.code}] ${error.message}`);

    if (error.cause !== undefined) {
      console.error("Causa original:", error.cause);
    }
  } else {
    console.error("Erro inesperado:", error);
  }

  process.exitCode = 1;
});
