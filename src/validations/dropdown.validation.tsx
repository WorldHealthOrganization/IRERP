import { z } from 'zod';
import { IDSchema } from './misc.validation';

export const dropdownSchema = z.object({
  id: IDSchema.optional(),
  value: z
    .string()
    .min(1, { message: 'This field cannot be left empty!' })
    .max(255, {
      message: 'This field must not exceed more than 255 characters.',
    }),
  is_active: z.boolean().optional(),
  secondary_value: z.boolean().nullable().optional(),
  technical_expertise: z.array(z.string()).optional(),
});

export type TDropdownForm = z.infer<typeof dropdownSchema>;
