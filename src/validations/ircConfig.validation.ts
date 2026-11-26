import { z } from 'zod';

export const ircDecisionLetterTemplateSchema = z.object({
  body: z.string().optional(),
});

export type TIrcDecisionLetterTemplate = z.infer<
  typeof ircDecisionLetterTemplateSchema
>;
