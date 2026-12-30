import z from "zod";

export const RequirementAnalysisSchema = z.strictObject({
  ambiguities: z.array(z.string()),
  missingInformation: z.array(z.string()),
  inconsistencies: z.array(z.string()),
  suggestions: z.array(z.string()),
  validationQuestions: z.array(z.string()),
});


export type RequirementAnalysis = z.infer<
  typeof RequirementAnalysisSchema
>;