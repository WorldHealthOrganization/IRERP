import i18n from '@libs/i18n';
import { t } from '@utils/translation';
import { z } from 'zod';
export const deactivateIrcSchema = z
  .object({
    note: z.string().min(1, { message: t('deactivateIrcModal.errorMsg') }),
    // date: z.date({ required_error: t('deactivateIrcModal.dateRequireMsg') }),
    date: z.union([z.date(), z.string()]).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (!data.date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['date'],
        message: i18n.t('Deactivation date is required!'),
      });
    }
  });

export type TDeactivateIrc = z.infer<typeof deactivateIrcSchema>;
