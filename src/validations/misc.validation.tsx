// import i18n from '@libs/i18n';
// import i18n from '@libs/i18n';
import { t } from '@utils/translation';
import { z } from 'zod';

export const IDSchema = z.union([z.string(), z.number()]);

export const fileUploadSchema = z.object({
  id: IDSchema.optional(),
  title: z
    .string()

    .optional(),
  file: z
    .string({
      message: 'Please upload a valid file',
    })
    .refine(
      (val) => {
        return !!val || val !== '' || val !== null;
      },
      {
        message: 'Please upload a valid file',
      },
    )
    .optional(),
});

export type TFile = z.infer<typeof fileUploadSchema>;

export const addressSchema = z.object({
  id: IDSchema,
  country: z.string(),
  state: z.string(),
  city: z.string(),
  housenumber: z.string(),
  street_address: z.string(),
  irc: z.number(),
});

export const phoneNumberSchema = z.string().superRefine((val, ctx) => {
  const countryCode = val?.split('-')?.[0]?.trim();
  const number = val?.split('-')?.[1]?.trim();
  const phoneNumber = countryCode + number;

  if (!number) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: t('irc.validations.phoneRequired'),
    });
    return;
  }

  // Check if the string consists only of one or more digits (i.e., a whole number)
  if (!/^\d+$/.test(number)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: t('irc.validations.invalid_digits'),
    });
    return;
  }

  //  Check if the phone number is invalid (i.e., consists only of zeros like 00000)
  if (/^0+$/.test(number)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: t('irc.validations.invalid_number'),
    });
    return;
  }

  // check if minimum length is 8
  if (phoneNumber.length < 8) {
    ctx.addIssue({
      code: z.ZodIssueCode.too_small,
      minimum: 8,
      origin: 'string',
      inclusive: true,
      message: t('irc.validations.too_short'),
    });
    return;
  }

  // check if maximum length is 15
  if (phoneNumber.length > 15) {
    ctx.addIssue({
      code: z.ZodIssueCode.too_big,
      maximum: 15,
      origin: 'string',
      inclusive: true,
      message: t('irc.validations.too_long'),
    });
    return;
  }
});
