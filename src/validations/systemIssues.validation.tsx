import { z } from 'zod';
export const systemValidationIssues = z.object({
  title: z.string(),
  error: z.array(z.string()),
});
export type TSystemValidationIssues = z.infer<typeof systemValidationIssues>;
