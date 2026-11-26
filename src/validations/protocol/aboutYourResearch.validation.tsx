import { wordsValidation } from '@utils/validation.utils';
import { z } from 'zod';
import { IDSchema } from '../misc.validation';

export const AboutYourResearchSchema = z.object({
  id: IDSchema.optional(),
  scientific_title: z
    .string()
    .trim()
    .nonempty({ message: 'Scientific title cannot be empty.' })
    .min(10, { message: 'Scientific title must be at least 10 characters.' })
    .max(300, { message: 'Scientific title cannot exceed 300 characters.' }),

  public_title: z
    .string()
    .trim()
    .nonempty({ message: 'Public title cannot be empty.' })
    .min(10, { message: 'Public title must be at least 10 characters.' })
    .max(300, { message: 'Public title cannot exceed 300 characters.' }),

  // Proposal Abstract
  introduction: z
    .string()
    .optional()
    .refine(
      (val) =>
        wordsValidation(
          {
            min: 0,
            max: 50,
            value: val as string,
          },
          { canBeEmpty: true },
        ),
      {
        message: 'Introduction must not exceed 50 words.',
      },
    ),
  objectives: z
    .string()
    .optional()
    .refine(
      (val) =>
        wordsValidation(
          {
            min: 0,
            max: 50,
            value: val as string,
          },
          { canBeEmpty: true },
        ),
      {
        message: 'Study objectives must not exceed 50 words.',
      },
    ),
  methods: z
    .string()
    .optional()
    .refine(
      (val) =>
        wordsValidation(
          {
            min: 0,
            max: 50,
            value: val as string,
          },
          { canBeEmpty: true },
        ),
      {
        message: 'Study methods must not exceed 50 words.',
      },
    ),
  expected_outcomes: z
    .string()
    .optional()
    .refine(
      (val) =>
        wordsValidation(
          {
            min: 0,
            max: 50,
            value: val as string,
          },
          { canBeEmpty: true },
        ),
      {
        message: 'Expected outcomes must not exceed 50 words.',
      },
    ),
  introduction_background: z.string().optional().nullable(),
  introduction_objective: z.string().optional().nullable(),

  // New Fields
  research_domain: z.array(IDSchema).optional(),
  research_area: z.array(IDSchema).optional(),
  health_conditions_not_applicable: z.boolean().optional(),
  health_conditions: z.array(IDSchema).optional(),
  procedure_coding_not_applicable: z.boolean().optional(),
  secondary_id_number_not_applicable: z.boolean().optional(),
  procedure_coding: z.array(IDSchema).optional(),
  research_implementation_place: z.string().optional().nullable(),
  keywords: z
    .array(z.string())
    .max(6, { message: 'should not exceed more than 6 keywords' })
    .optional(),

  // Secondary Identifying Numbers
  secondary_ids: z
    .array(
      z.object({
        issuing_authority: z
          .string()
          .max(255, { message: 'Cannot exceed 255 characters' }),
        identifier_number: z
          .string()
          .max(255, { message: 'Cannot exceed 255 characters' }),
      }),
    )
    .optional(),
});
