import { z } from 'zod';

export const notificationSettingSchema = z.object({
  id: z.number(),
  description: z.string().optional(),
  email_content: z.string().min(1, { message: 'Email content is required.' }),
  email_subject: z.string().min(1, { message: 'Email subject is required.' }),
  is_email: z.boolean(),
  is_notification: z.boolean(),
  key: z.string(),
  label: z.string().optional(),
  notification_message: z.string().nullable(),
  notification_title: z.string().nullable(),
  group: z.string().optional(),
  type: z.string().optional(),
});

export type TNotificationSetting = z.infer<typeof notificationSettingSchema>;
