import { z } from 'zod';

export const institutionSchema = z.object({
  name: z.string().min(1, { message: 'Please enter a valid name' }),
  id: z.number().optional(),
  institution: z.number().optional(),
  institution_name: z.string().optional(),
  has_irc: z.boolean().optional(),
  institute_type_name: z
    .string()
    .min(1, { message: 'Please enter a valid institution' }),
  acronyms: z.string().optional(),
  country: z.string().min(1, { message: 'Please select a valid country' }),
  city: z.string().optional(),
  state: z.string().optional(),
  street: z.string().optional(),
  // house_no: z.string().optional(),
  status: z.string().optional(),
  website: z.string().optional(),
  primary_email: z.string().email('Invalid email address').optional(),
  primary_phone: z.string().optional(),
  institute_nature: z.string().optional(),
  institute_type: z.string().optional(),
  is_active: z.boolean(),
  contact_person: z.object({
    first_name: z.string().optional(),
    middle_name: z.string().optional(),
    last_name: z.string().optional(),
    institution: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
  }),
});

export const InstitutionFormSchema = z.object({
  name: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  institute_type: z.string().optional().nullable(),
  street: z.string().optional().nullable(),
  website: z.string().optional().nullable(),
  primary_email: z
    .string()
    .email('Invalid email address')
    .or(z.literal(''))
    .optional()
    .nullable(),

  primary_phone: z
    .string()
    .min(1, { message: 'Phone number is required' })
    .superRefine((val, ctx) => {
      if (val.trim() === '') return;

      const parts = val.split('-');

      if (parts.length !== 2 || !parts[1]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Phone number is required ',
        });
        return;
      }

      const phonePart = parts[1].trim();

      if (!/^\d{10}$/.test(phonePart)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Phone number must be exactly 10 digits.',
        });
      }
    }),

  contact_person: z.object({
    first_name: z
      .string()
      .nullable()
      .optional()
      .superRefine((val, ctx) => {
        if (!val || val.trim() === '') {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'First name is required',
          });
        }
      }),
    middle_name: z.string().optional().nullable(),
    last_name: z
      .string()
      .nullable()
      .optional()
      .superRefine((val, ctx) => {
        if (!val || val.trim() === '') {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Last name is required',
          });
        }
      }),
    institution: z.string().optional().nullable(),
  }),
  institute_nature: z.string().optional().nullable(),
});

export type InstitutionForm = z.infer<typeof InstitutionFormSchema>;
export type Institution = z.infer<typeof institutionSchema>;
