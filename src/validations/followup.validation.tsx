import { z } from 'zod';
import { IDSchema } from './misc.validation';

export const fieldSchema = z.object({
  id: z.number().optional(),
  value: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  new_value: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  updated_value: z
    .record(z.string(), z.union([z.string(), z.number()]))
    .optional(),
  form_value: z
    .record(z.string(), z.union([z.string(), z.number()]))
    .optional(),
  field_name: z.string().optional(),
  field_title: z.string().optional(),
  form_group: z.enum([
    'institutional-profile',
    'irc-details',
    'research-profile',
    'irc-membership',
    'supporting-documents',
  ]),
  status: z.enum(['pending', 'fixed', 'resolved']).optional(),
  irc_feedback: z.string().optional(),
  section: z.string().optional(),
  is_section: z.boolean().optional(),
  follow_up: IDSchema.optional(),
});

export type TField = z.infer<typeof fieldSchema>;

const followUpCommentSchema = z.object({
  id: z.number().int().optional(),
  created_at: z.date().optional(),
  updated_at: z.date().optional(),
  comment: z.string().optional(),
  edited: z.boolean().optional(),
  commenter_role: z.enum(['admin', 'other_roles']).optional(),
  follow_up: z.number().int().optional(),
});
export type TFollowUpComment = z.infer<typeof followUpCommentSchema>;

export const followUpSchema = z.object({
  id: z.number().optional(),
  irc: z.number().optional(),
  content: z.string().optional(),
  section: z.string().optional(),
  is_section: z.boolean().optional(),
  status: z.enum(['pending', 'fixed', 'resolved']),
  temp_status: z.enum(['pending', 'fixed', 'resolved']),
  submitted: z.boolean().optional(),
  comments: z.array(followUpCommentSchema),
  irc_feedback: z.string().optional(),
  fields: z.array(fieldSchema),
});

export type TFollowUps = z.infer<typeof followUpSchema>;

// export type TFollowUps = {
//   fields: TFollowUp[];
//   [key: string]: TFollowUp[];
// };
