import { z } from 'zod';

export const memberRegistrySchema = z.object({
  id: z.number().optional(),
  profile: z.object({
    id: z.number().optional(),
    email: z.string().optional(),
    technical_expertise: z.array(
      z.object({
        id: z.number().optional(),
        name: z.string().optional(),
      }),
    ),
    first_name: z.string().optional(),
    middle_name: z.string().optional(),
    last_name: z.string().optional(),
  }),
  affilate: z.string().optional(),
  role: z.string().optional(),
  status: z.string().optional(),
  appointment_date_start: z.date().optional(),
  appointment_date_end: z.date().optional(),
});

export type MemberRegistry = z.infer<typeof memberRegistrySchema>;
