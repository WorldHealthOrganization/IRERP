import { z } from 'zod';
import { IDSchema } from './misc.validation';
export const appSettingSchema = z.object({
  id: IDSchema.optional(),
  group_name: z.string().optional(),
  field_key: z.string().optional(),
  field_label: z.string().optional(),
  field_remarks: z.string().optional(),
  field_value: z.string().optional(),
});

export type TAppSetting = z.infer<typeof appSettingSchema>;
