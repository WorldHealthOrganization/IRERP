import z from 'zod';
import { IDSchema } from './misc.validation';

export const sponsorRegistrySchema = z.object({
  id: IDSchema.optional(),
  name: z
    .string()
    .min(1, { message: 'Name cannot be left empty!' })
    .max(255, { message: 'Name must be less than 255 characters!' }),
  country: z.string().min(1, { message: 'Country cannot be left empty!' }),
  address: z
    .string()
    .min(1, { message: 'Address field cannot be left empty!' }),
  district: z.string().min(1, { message: 'District cannot be left empty!' }),
  state: z.string().min(1, { message: 'State cannot be left empty!' }),
  is_active: z.boolean().optional(),
});

export type Sponsor = z.infer<typeof sponsorRegistrySchema>;
