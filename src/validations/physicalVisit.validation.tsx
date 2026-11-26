import i18n from '@libs/i18n';
import { t } from '@utils/translation';
import { handleInvalidUnionErrors } from '@utils/validation.utils';
import { z } from 'zod';
import { fileUploadSchema } from './misc.validation';

export const physicalVisitSchema = z.object({
  id: z.number(),
  created_at: z.string().datetime(),
  currency: z.string().optional(),
  updated_at: z.string().datetime(),
  amount_paid: z.string().optional(),
  profile_image: z.string().optional(),
  description: z.string().min(1),
  status: z.enum(['pending', 'completed', 'cancelled']),
  irc: z.number(),
  scheduled_date: z.date().optional(),
  images: z.array(z.unknown()),
  files: z
    .array(z.object({ file: z.string(), title: z.string().optional() }))
    .optional(),
  date: z.string().optional(),
  file: z.string().optional(),
  created_by_name: z.string().optional(),
  visit_performed_by: z.string().optional(),
  created_date: z.string().optional(),
});
export type TPhysicalVisit = z.infer<typeof physicalVisitSchema>;

export const physicalVisitFormSchema = z
  .object({
    scheduled_date: z.union([z.date(), z.string()]).optional().nullable(),
    visit_performed_by: z
      .string()
      .max(255, {
        message: t('physicalVisit.validation.visitPerformedBy'),
      })
      .optional(),
    description: z.string().optional(),
    currency: z.string().optional(),
    payment_made_to_individual: z.boolean().optional(),
    images: z.union([z.array(z.unknown()), fileUploadSchema], {
      error: handleInvalidUnionErrors({
        messages: {
          invalidUnionMessage: 'Please select a valid image format',
          invalidTypeMessage: 'Invalid image type',
        },
      }),
    }),
    irc_status: z.string().default('pending'),
    amount_paid: z
      .string()
      .refine(
        (val) => {
          if (val) {
            return val.trim().split('_')[1].length <= 10;
          } else {
            return true;
          }
        },
        {
          message: 'Paid Amount should not exceed 10 digits.',
        },
      )
      .optional(),
  })
  .superRefine((data, ctx) => {
    const isEmpty = (value?: string) => !value?.trim();
    if (data.irc_status === 'pending') {
      if (!data.scheduled_date) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['scheduled_date'],
          message: i18n.t('Schedule date is required!'),
        });
      }
    } else {
      if (data.irc_status === 'completed') {
        if (!data.scheduled_date) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['scheduled_date'],
            message: i18n.t('Visit date is required!'),
          });
        }
      }
      if (
        data.irc_status &&
        ['cancelled', 'completed'].includes(data.irc_status) &&
        isEmpty(data.description)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['description'],
          message:
            data.irc_status === 'cancelled'
              ? 'Cancellation reason is required.'
              : 'Please enter visit details.',
        });
      }

      if (data.payment_made_to_individual && !data.amount_paid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['amount_paid'],
          message: i18n.t('This field is required!'),
        });
      }

      if (data.irc_status === 'completed' && isEmpty(data.visit_performed_by)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['visit_performed_by'],
          message: i18n.t('This field cannot be left empty!'),
        });
      }
    }
  });

export type TPhysicalVisitForm = z.infer<typeof physicalVisitFormSchema>;
