import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { z } from 'zod';
import { fileUploadSchema, IDSchema } from '../misc.validation';

export const SponsorSchema = z.object({
  id: IDSchema.optional(),
  name: z.string().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  district: z.string().optional(),
  address: z.string().optional(),
  is_active: z.string().optional(),
});

const maxDigitValidation = (maxDigit: number, message: string) =>
  z
    .union([z.string(), z.number()])
    .transform((val) => Number(val))
    .refine((val) => val.toString().length <= maxDigit, message);

const sponsorSchema = z.object({
  sponsor: IDSchema.optional().nullable(),
  type: z.string().optional(),
  name: z.string().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  district: z.string().optional(),
  address: z.string().optional(),
  estimated_budget: maxDigitValidation(
    10,
    'Estimated budget must be equal or less than 10 digits.',
  )
    .optional()
    .nullable(),
  primary_sponsor_file: z
    .union([z.array(fileUploadSchema), z.array(IDSchema)])
    .optional()
    .nullable(),
  estimated_budget_currency: z.string().optional(),
  local_budget: z
    .union([z.string(), z.number()])
    .transform((val) => Number(val))
    .optional()
    .nullable(),
  local_budget_currency: z.string().optional(),
  not_applicable_reason: z.string().optional().nullable(),
  sponsor_file_not_applicable: z.boolean().optional(),
});

export const SponsorAndBudgetSchema = z
  .object({
    protocol: IDSchema.optional(),
    id: IDSchema.optional(),
    is_self_sponsored: z.string().optional(),
    total_budget: maxDigitValidation(
      10,
      'Total budget must be equal or less than 10 digits.',
    )
      .optional()
      .nullable(),
    total_budget_currency: z.string().optional(),
    self_funding_local_budget_currency: z.string().optional(),

    // sponsors
    is_secondary_sponsor: z.boolean().optional(),
    sponsors: z.array(sponsorSchema),

    budget_breakdown: z
      .string()
      .nullable()
      .refine((val) => val !== null && val.trim() !== '', {
        message:
          'Please provide a budget breakdown. This field cannot be empty.',
      }),
  })
  .superRefine((data, ctx) => {
    if (
      !!data.is_self_sponsored &&
      data.is_self_sponsored === 'yes' &&
      !data.total_budget
    ) {
      ctx.addIssue({
        path: ['total_budget'],
        code: z.ZodIssueCode.custom,
        message: 'Estimated budget is required.',
      });
    }

    // Sponsor-specific validations
    if (data.is_self_sponsored === 'no' && Array.isArray(data.sponsors)) {
      data.sponsors.forEach((sponsor, index) => {
        const requiredFields: (keyof typeof sponsor)[] = [
          'sponsor',
          'name',
          'country',
          'state',
          'district',
          'address',
          'type',
          'estimated_budget',
          'estimated_budget_currency',
        ];

        requiredFields.forEach((field) => {
          const value = sponsor[field];
          const isEmpty =
            value === undefined ||
            value === null ||
            (typeof value === 'string' && value.trim() === '') ||
            (typeof value === 'number' && isNaN(value));

          if (isEmpty) {
            ctx.addIssue({
              path: ['sponsors', index, field],
              code: z.ZodIssueCode.custom,
              message: `${normalizeSnakeCase(field)} is required`,
            });
          }

          if (sponsor.estimated_budget) {
            const budgetStr = sponsor.estimated_budget.toString();

            const match = budgetStr.match(/^(\d{1,13})(\.\d{2})?$/);

            if (!match) {
              ctx.addIssue({
                path: ['sponsors', index, 'estimated_budget'],
                code: z.ZodIssueCode.custom,
                message: 'Estimated budget must have at most 10 digits total.',
              });
            }
          }
        });
      });
    }
  });

export type TSponser = z.infer<typeof SponsorSchema>;
