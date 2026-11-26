import { z } from 'zod';
import { IDSchema } from '../misc.validation';

export const protocolSettingFieldSchema = z.object({
  id: IDSchema.optional(),
  label: z
    .string()
    .min(1, { message: 'This field cannot be left empty!' })
    .max(255, {
      message: 'This field cannot exceed more than 255 characters',
    }),
  is_active: z.boolean().optional(),
  allow_multiple: z.boolean().optional(),
  required: z.boolean().optional(),
  sub_label: z.string().optional(),
  placeholder: z.string().optional(),
  display_order: z
    .union([z.number(), z.literal('')])
    .refine((val) => typeof val === 'number' && val >= 0, {
      message: 'Display order must be a number equal to or greater than zero.',
    }),
});

export type TProtocolSettingForm = z.infer<typeof protocolSettingFieldSchema>;
