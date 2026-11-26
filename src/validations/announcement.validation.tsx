import { t } from '@utils/translation';
import { z } from 'zod';
import { typeErrorMessages } from '@utils/validation.utils';

export const relatedFile = z.object({
  file: z.string(),
  title: z.string(),
  id: z.number(),
});

export const announcementSchema = z
  .object({
    id: z.number().optional(),
    title: z
      .string(typeErrorMessages({ required: t('announcement.titleErrorMsg') }))
      .min(1, { message: t('announcement.titleErrorMsg') }),
    content: z
      .string(
        typeErrorMessages({ required: t('announcement.contentErrorMsg') }),
      )
      .min(1, { message: t('announcement.contentErrorMsg') })
      .superRefine((value, ctx) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(value, 'text/html');

        // Get the *visible* text (ignores tags like <p>, <strong>, etc.)
        const visibleText = doc.body.textContent || '';

        if (visibleText.trim().length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('announcement.contentErrorMsg'),
          });
        }
      }),
    visibility: z
      .string(
        typeErrorMessages({ required: t('announcement.visibilityErrorMsg') }),
      )
      .min(1, { message: t('announcement.visibilityErrorMsg') }),
    created_at: z.date().optional(),
    updated_at: z.date().optional(),
    is_active: z.boolean().optional(),
    start_date: z.union([z.date(), z.string()]).optional().nullable(),
    end_date: z.union([z.date(), z.string()]).optional().nullable(),
    status: z.string().optional(),
    notify_irc_admin: z.boolean().optional(),
    created_by: z.string().optional(),
    announcement_type: z
      .string(typeErrorMessages({ required: 'Announcement type is required.' }))
      .min(1, { message: 'Announcement type is required.' }),
    related_files: z.union([z.array(z.unknown()), z.unknown()]).optional(),
    published_date: z.date().optional(),
    profile_photo: z.string().optional(),
    profile_id: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const { start_date, end_date } = data;

    if (!start_date || !end_date) return;

    const start = new Date(start_date).setHours(0, 0, 0, 0);
    const end = new Date(end_date).setHours(0, 0, 0, 0);

    if (start === end) {
      ctx.addIssue({
        path: ['end_date'],
        code: z.ZodIssueCode.custom,
        message:
          'Start and end date can’t be the same — please pick a different end date.',
      });
    } else if (start > end) {
      ctx.addIssue({
        path: ['start_date'],
        code: z.ZodIssueCode.custom,
        message: 'Start date must be earlier than the end date.',
      });
    }
  });

export const announcementTypeSchema = z.object({
  id: z.number().optional(),
  name: z.string().optional(),
  created_at: z.date().optional(),
  updated_at: z.date().optional(),
  is_active: z.boolean().optional(),
  created_by_user: z.string().optional(),
});

export type TAnnouncement = z.infer<typeof announcementSchema>;
export type TAnnouncementType = z.infer<typeof announcementTypeSchema>;
export type TRelatedFiles = z.infer<typeof relatedFile>;
