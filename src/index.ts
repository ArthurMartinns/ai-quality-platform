import { analyzeRequirement } from "./requirement.service";

async function main() {
  const requirements = [
    `
      O sistema deverá permitir que o usuário
      realize pagamentos com cartão de crédito.
    `,
    `- O sistema deverá permitir que o administrador exclua usuários.`,
    `- O sistema deverá permitir que o cliente solicite o cancelamento de uma compra.`,
  ];

  for (const requirement of requirements) {
    const analysis = await analyzeRequirement(requirement);
    console.log("Requisito:", requirement);
    console.log("\nAnálise da IA:\n", analysis);
  }
}

main().catch(console.error);
