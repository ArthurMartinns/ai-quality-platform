
import {
  analyzeRequirementStream,
} from "./service/requirement.service";

async function main() {
  const requirement =
    "O sistema deverá permitir que o cliente solicite o cancelamento de uma compra.";

  console.log("Requisito:", requirement);
  console.log("\nGerando análise:\n");

  const analysis = await analyzeRequirementStream(
    requirement,
    (chunk) => {
      process.stdout.write(chunk);
    }
  );

  console.log("\n\nAnálise validada com sucesso!");

  console.log("\nResumo:");
  console.log("Ambiguidades:", analysis.ambiguities.length);
  console.log("Informações ausentes:", analysis.missingInformation.length);
  console.log("Inconsistências:", analysis.inconsistencies.length);
  console.log("Sugestões:", analysis.suggestions.length);
  console.log("Perguntas:", analysis.validationQuestions.length);
}

main().catch(console.error);
