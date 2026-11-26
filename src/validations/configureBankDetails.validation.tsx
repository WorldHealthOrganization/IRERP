import { t } from '@utils/translation';
import { handleInvalidUnionErrors } from '@utils/validation.utils';
import { z } from 'zod';
import { fileUploadSchema, IDSchema } from './misc.validation';

export const bankDetailsItemSchema = z.object({
  id: z.union([z.string(), z.number()]).optional().nullable(),
  bank_name: z
    .string()
    .min(1, { message: t('configureBankDetails.bankNameRequired') }),
  account_name: z
    .string()
    .min(1, { message: t('configureBankDetails.accountNameRequired') }),
  account_number: z
    .string()
    .min(1, { message: t('configureBankDetails.accountNumberRequired') })
    .regex(/^\d+$/, { message: t('configureBankDetails.accountNumberInvalid') })
    .max(30, { message: t('configureBankDetails.accountNumberTooLong') }),
  account_qr: z
    .union([z.array(fileUploadSchema), z.array(IDSchema)], {
      error: handleInvalidUnionErrors({
        messages: {
          invalidUnionMessage: t('configureBankDetails.accountQrInvalid'),
          invalidTypeMessage: t('configureBankDetails.accountQrInvalid'),
        },
      }),
    })
    .optional()
    .nullable(),
});

export const configureBankDetailsSchema = z.object({
  free_for_student_protocol: z.boolean(),
  free_for_non_student_protocol: z.boolean(),
  bank_details: z
    .array(bankDetailsItemSchema)
    .min(1, { message: t('configureBankDetails.bankDetailsRequired') }),
});

export type TBankDetailsItem = z.infer<typeof bankDetailsItemSchema>;
export type TConfigureBankDetails = z.infer<typeof configureBankDetailsSchema>;
