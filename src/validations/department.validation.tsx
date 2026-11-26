import { z } from 'zod';

export const departmentSchema = z.object({
  id: z.string().optional(),
  is_active: z.boolean(),
  status: z.string().optional(),
  name: z.string().optional(),
});

export const departmentFormSchema = z.object({
  // department: z.string().optional(),
  name: z.string().min(1, { message: 'Department name is required' }),
});

export type TDepartment = z.infer<typeof departmentSchema>;
export type DepartmentForm = z.infer<typeof departmentFormSchema>;
