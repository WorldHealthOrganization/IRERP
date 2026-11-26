import { z } from 'zod';
import { IDSchema } from './misc.validation';

export const ircRegistrySchema = z.object({
  id: IDSchema,
  name: z.string().optional(),
  district: z.string().nullable().optional(),
  institution_name: z.string().optional(),
  // District of the IRC's institute (shown as "Institute, District")
  institution_district: z.string().nullable().optional(),
  registration_date: z.number().optional(),
  irc_status: z.string().optional(),
  irc_member_count: z.number().optional(),
  no_of_protocols_reviewed: z.number().optional(),
  address: z
    .object({
      id: z.number().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
    })
    .optional(),
  institution: z
    .object({
      id: z.number().optional(),
      institute_type_name: z.string().optional(),
      name: z.string().optional(),
    })
    .optional(),
  admins: z.array(z.string({})),
  member: z.string().optional(),

  irc_member: z
    .array(
      z.object({
        id: z.number().optional(),
        role: z.string().optional(),
        profile: z.object({
          id: z.number().optional(),
          first_name: z.string().optional(),
          middle_name: z.string().optional(),
          last_name: z.string().optional(),
        }),
      }),
    )
    .optional(),

  research_info: z
    .array(
      z.object({
        scope_non_intervention: z.boolean(),
        scope_intervention: z.boolean().optional(),
        research_type_detail: z
          .array(
            z.object({
              id: z.number().optional(),
              name: z.string().optional(),
            }),
          )
          .optional(),
      }),
    )
    .optional(),
  research_scope: z.array(z.string()).optional(),
  contact_person: z.object({
    id: z.number().optional(),
    phone: z.number().optional(),
    email: z.string().optional(),
  }),
  director: z.object({
    id: z.number().optional(),
    phone: z.number().optional(),
    email: z.string().optional(),
  }),
});

export type IrcRegistry = z.infer<typeof ircRegistrySchema>;
