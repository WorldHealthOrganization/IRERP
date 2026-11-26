import { z } from 'zod';

export const auditLogSchema = z.object({
  id: z.string().optional(),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
  action: z.string().optional(),
  model_name: z.string().optional(),
  object_id: z.number().optional(),
  target: z.string().optional(),
  fullname: z.string().optional(),
  old_values: z.array(z.string().optional()).optional(),
  new_values: z.array(z.string().optional()).optional(),
  updated_fields: z.array(z.string()).optional(),
  ip_address: z.string().optional(),
  log_text: z.string().optional(),
  user: z.number().optional(),
  content_type: z.number().optional(),
  verb: z.string().optional(),
  author_profile_id: z.string().optional(),
});

export type TAuditlog = z.infer<typeof auditLogSchema>;
