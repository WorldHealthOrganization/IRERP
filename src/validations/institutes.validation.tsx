import { z } from 'zod';

export const institutesScchema = z.object({
  id: z.union([z.number(), z.string()]).optional(),
  name: z.string().optional(),
  acronyms: z.string().nullable().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  street: z.string().optional(),
  house_no: z.string().nullable().optional(),
  country: z.string().optional(),
  status: z.string().optional(),
  website: z.string().optional(),
  institute_nature: z.string().optional(),
  institute_type: z.number().optional(),
  institute_type_name: z.string().optional(),
  contact_person: z
    .object({
      id: z.number().optional(),
      honorific: z.string().optional(),
      first_name: z.string().optional(),
      middle_name: z.string().nullable().optional(),
      last_name: z.string().optional(),
      email: z.string().optional(),
    })
    .optional(),
  contact_person_email: z.string().optional(),
  primary_phone: z.string().optional(),
  address: z.string().optional(),
  primary_email: z.string().optional(),
});
export const InstitutesFormSchema = z.object({
  name: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  institute_type_name: z.string().optional(),
  contact_person: z
    .object({
      id: z.number().optional(),
      first_name: z.string().optional(),
      middle_name: z.string().optional(),
      last_name: z.string().optional(),
    })
    .optional(),

  primary_phone: z.string().optional(),
  primary_email: z.string().optional(),
  address: z.string().optional(),
});

export type InstitutesForm = z.infer<typeof InstitutesFormSchema>;
export type Institute = z.infer<typeof institutesScchema>;
