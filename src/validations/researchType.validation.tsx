import { z } from 'zod';
export const researchTypeSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  description: z.string().optional(),
});

export type TResearchType = z.infer<typeof researchTypeSchema>;
