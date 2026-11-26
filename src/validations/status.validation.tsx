import { z } from 'zod';
export const workStatusSchema = z.object({
  id: z.string().optional(),
  label: z.string(),
});

export const workStatusFormSchema = z.object({
  label: z.string(),
});

export type TWorkingStatusForm = z.infer<typeof workStatusFormSchema>;
export type TWorkingStatus = z.infer<typeof workStatusSchema>;
