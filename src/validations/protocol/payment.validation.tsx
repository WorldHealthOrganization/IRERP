import { isNotEmptyArray } from '@utils/array.utils';
import { parseDate } from '@utils/date.utils';
import { handleInvalidUnionErrors } from '@utils/validation.utils';
import { z } from 'zod';
import { fileUploadSchema, IDSchema, TFile } from '../misc.validation';

export const paymentSchema = z
  .object({
    protocol: IDSchema.optional(),
    submission_fee: z.number().optional(),
    payment_method: z.string().min(1, 'Payment method is required'),
    currency: z.string().optional(),
    transaction_amount: z.union([z.number(), z.string()]).refine(
      (val) => {
        return !!val;
      },
      {
        message: 'Transaction amount is required',
      },
    ),
    deposited_by: z.string().min(1, 'Deposited by is required'),
    remarks: z.string().optional().nullable(),
    transaction_date: z
      .union([
        z.date({ message: 'Please select a valid transaction date' }),
        z.string(),
      ])
      .refine(
        (val) => {
          if (!val) return false;
          const date = parseDate(val);
          if (!date) return false;
          return date <= new Date();
        },
        {
          message: 'Transaction date must be less than or equal to today',
          path: ['transaction_date'],
        },
      )
      .refine((val) => !!val, {
        message: 'Transaction date is required',
      }),
    payment_proof: z
      .union([z.array(fileUploadSchema), z.array(IDSchema)], {
        error: handleInvalidUnionErrors({
          messages: {
            invalidUnionMessage: 'Please select a valid payment proof format',
            invalidTypeMessage: 'Invalid payment proof type',
          },
        }),
      })
      .refine(
        (val) => {
          return Array.isArray(val)
            ? isNotEmptyArray(val)
            : (val as TFile)?.file;
        },
        {
          message: 'Payment proof is required',
        },
      ),
  })
  .superRefine((data, ctx) => {
    if (
      data?.currency === 'NPR' &&
      !!data?.transaction_amount &&
      !!data?.submission_fee &&
      Number(data?.transaction_amount) !== Number(data?.submission_fee)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['transaction_amount'],
        message: 'Deposited/Paid amount must be equal to submission fee',
      });
    }

    if (
      data?.currency !== 'NPR' &&
      !!data?.transaction_amount &&
      Number(data?.transaction_amount).toString().length > 10
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['transaction_amount'],
        message: 'Deposited/Paid amount must be equal or less than 10 digits.',
      });
    }
  });

export type TPaymentForm = z.infer<typeof paymentSchema>;
