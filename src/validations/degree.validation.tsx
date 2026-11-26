import { z } from 'zod';
export const degreeSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  is_active: z.boolean(),
});

export const degreeFormSchema = z.object({
  // degree: z.string().optional(),
  name: z.string().min(1, { message: 'Degree name is required' }),
});

export type TDegreeForm = z.infer<typeof degreeFormSchema>;
export type TDegree = z.infer<typeof degreeSchema>;
