import { z } from 'zod';

export const designationSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  is_active: z.boolean(),
  status: z.string().optional(),
});

export const designationFormSchema = z.object({
  name: z.string().min(1, { message: 'Designation name is required' }),
});

export type DesignationForm = z.infer<typeof designationFormSchema>;
export type TDesignation = z.infer<typeof designationSchema>;
