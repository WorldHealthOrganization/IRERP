import { z } from 'zod';
import { typeErrorMessages } from '@utils/validation.utils';
export const accrediationSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  is_active: z.boolean(),
  // acronym: z.string().optional(),
  accreditation: z.string().optional(),
  status: z.string().optional(),
  accrediting_agency: z.string().optional(),
});

export const accrediationFormSchema = z.object({
  name: z
    .string(
      typeErrorMessages({ required: 'Accreditation agency name is required' }),
    )
    .min(1, { message: 'Accreditation agency name is required' })
    .max(255, {
      message: 'Ensure this field has no more than 255 characters.',
    }),
});

export const followUpAccreditationSchema = z
  .array(
    z.object({
      accrediting_agency: z
        .union([z.string(), z.number()])
        .transform((value) => String(value))
        .refine((value) => value.trim().length > 0, {
          message: 'Accrediting agency name is required',
        }),
      year: z
        .union([z.string(), z.number()])
        .transform((value) => String(value))
        .refine((value) => value.trim().length > 0, {
          message: 'Year of Accrediation is required',
        }),
    }),
  )
  .min(1, { message: 'At least one accreditation entry is required' });

export type TAccrediation = z.infer<typeof accrediationSchema>;

export type AccerdiationForm = z.infer<typeof accrediationFormSchema>;
