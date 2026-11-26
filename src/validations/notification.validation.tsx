import { z } from 'zod';

export const urlParamsSchema = z.object({
  id: z.number().optional(),
  type: z.string().optional(),
  step: z.string().optional(),
  route_key: z.string().optional(),
  action_title: z.string().optional(),
  // Conversation notifications (query string): open the message drawer on this
  // thread; `thread` is the older name used before the drawer
  messages: z.number().optional(),
  thread: z.number().optional(),
  irc: z.number().optional(),
  reviewerId: z.number().optional(),
});
export type TUrl = z.infer<typeof urlParamsSchema>;

export const notificationSchema = z.object({
  id: z.number(),
  icon: z.string(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  title: z.string(),
  message: z.string(),
  is_read: z.boolean(),
  read_at: z.string().datetime().nullable(),
  action_url: z.string().url().nullable(),
  related_object_id: z.number().nullable(),
  notification_type: z.string(),
  visibility_in_app: z.boolean(),
  visibility_email: z.boolean(),
  archived: z.boolean(),
  scheduled_archive_at: z.string().datetime().nullable(),
  requires_action: z.boolean(),
  action_label: z.string().nullable(),
  action_params: urlParamsSchema.nullable(),
  sent_by: z.any().nullable(),
  user: z.number(),
  irc: z.number(),
  event_label: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
});

export type TNotification = z.infer<typeof notificationSchema>;
