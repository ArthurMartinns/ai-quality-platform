import assert from "node:assert/strict";
import test from "node:test";
import { LLMError } from "../src/errors/llm.error";
import { parseRequirement } from "../src/utils/parse-requirements";
import { withRetry } from "../src/utils/retry";

const validAnalysis = {
  ambiguities: ["Ambiguidade"],
  missingInformation: [],
  inconsistencies: [],
  suggestions: [],
  validationQuestions: [],
};

test("valida a resposta estruturada", () => {
  assert.deepEqual(parseRequirement(JSON.stringify(validAnalysis)), validAnalysis);
  for (const [input, code] of [
    [" ", "EMPTY_RESPONSE"],
    ["{", "INVALID_JSON"],
    ["{}", "INVALID_SCHEMA"],
  ] as const) {
    assert.throws(() => parseRequirement(input), (error: unknown) =>
      error instanceof LLMError && error.code === code
    );
  }
});

test("não repete erros que não são recuperáveis", async () => {
  let attempts = 0;
  await assert.rejects(withRetry(async () => {
    attempts++;
    throw new LLMError("PROVIDER_ERROR", "falha");
  }), (error: unknown) => error instanceof LLMError && error.code === "PROVIDER_ERROR");
  assert.equal(attempts, 1);
});

test("classifica respostas sem alternativas e gerações interrompidas", async () => {
  process.env.GROQ_API_KEY = "test-key";
  const { groq } = await import("../src/config/groq");
  const { analyzeRequirement } = await import("../src/service/requirement.service");
  const originalCreate = groq.chat.completions.create;
  try {
    groq.chat.completions.create = (async () => ({ choices: [] })) as unknown as typeof originalCreate;
    await assert.rejects(analyzeRequirement("requisito"), (error: unknown) =>
      error instanceof LLMError && error.code === "EMPTY_RESPONSE"
    );
    groq.chat.completions.create = (async () => ({ choices: [{ finish_reason: "length" }] })) as unknown as typeof originalCreate;
    await assert.rejects(analyzeRequirement("requisito"), (error: unknown) =>
      error instanceof LLMError && error.code === "INCOMPLETE_RESPONSE"
    );
  } finally {
    groq.chat.completions.create = originalCreate;
  }
});
