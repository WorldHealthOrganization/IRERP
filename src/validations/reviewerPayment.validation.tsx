import { z } from 'zod';
import { typeErrorMessages } from '@utils/validation.utils';

export const reviewerPaymentSettingsSchema = z
  .object({
    reviewer_payment_enabled: z.boolean(),
    reviewer_payment_amount: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.number().nullable(),
    ),
  })
  .superRefine((data, ctx) => {
    if (
      data.reviewer_payment_enabled &&
      (data.reviewer_payment_amount === null ||
        Number(data.reviewer_payment_amount) <= 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Amount per review is required and must be greater than 0.',
        path: ['reviewer_payment_amount'],
      });
    }
  });

export type TReviewerPaymentSettings = z.infer<
  typeof reviewerPaymentSettingsSchema
>;

export const payReviewersSchema = z.object({
  paid_date: z.date(typeErrorMessages({ required: 'Paid date is required.' })),
  payment_reference: z.string().max(255).optional(),
  remarks: z.string().optional(),
});

export type TPayReviewers = z.infer<typeof payReviewersSchema>;

export const revertPayoutSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'A reason is required to revert a payment.')
    .max(1000),
});

export type TRevertPayout = z.infer<typeof revertPayoutSchema>;
