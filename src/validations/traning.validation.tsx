import { z } from 'zod';

export const traningSchema = z.object({
  name: z.string().optional(),
  id: z.string().optional(),
  label: z.string().optional(),
  type: z.string().optional(),
  is_active: z.boolean(),
});

export const traningFormSchema = z.object({
  label: z.string().optional(),
  type: z.string().optional(),
});

export type TrainingForm = z.infer<typeof traningFormSchema>;
export type Training = z.infer<typeof traningSchema>;
