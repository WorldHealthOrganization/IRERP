import { z } from 'zod';
import { IDSchema } from './misc.validation';
export const institutionTypeSchema = z.object({
  id: IDSchema.optional(),
  name: z.string(),
  is_active: z.boolean().optional(),
});

export type TInstitutionType = z.infer<typeof institutionTypeSchema>;
