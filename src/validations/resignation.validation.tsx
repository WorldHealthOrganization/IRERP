import i18n from '@libs/i18n';
import { z } from 'zod';
import { typeErrorMessages } from '@utils/validation.utils';
export const resignationSchema = z
  .object({
    reason: z
      .string(typeErrorMessages({ required: 'Reason is required' }))
      .min(1, { message: 'Reason is required' })
      .nullable(),
    resignation_date: z.union([z.date(), z.string()]).optional().nullable(),
    request_reassignment_of_protocols: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if ((data.reason && !data.reason.trim()) || data.reason === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Reason is required',
        path: ['reason'],
      });
    }
    if (!data.resignation_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['resignation_date'],
        message: i18n.t('Resignation date is required!'),
      });
    }
  });

export type TResgination = z.infer<typeof resignationSchema>;
