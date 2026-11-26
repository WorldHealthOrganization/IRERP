import { z } from 'zod';
import { typeErrorMessages } from '@utils/validation.utils';
import { fileUploadSchema, IDSchema } from '../misc.validation';

export const sexOptions = ['male', 'female', 'all', 'other'] as const;

const outcomeSchema = z.object({
  type: z.enum(['primary', 'secondary']),
  name: z.string().optional(),
  metric: z.string().optional(),
  time_frame: z.string().optional(),
});

export const methodologySchema = z
  .object({
    id: IDSchema.optional(),
    protocol: IDSchema.optional().nullable(),
    study_type: z.string().optional().nullable(),
    is_clinical_trial: z.union([z.string(), z.boolean()]).optional(),
    has_data_monitoring: z.union([z.string(), z.boolean()]).optional(),
    study_design: IDSchema.optional().nullable(),
    study_design_description: z.string().optional().nullable(),
    study_design_other: z.string().optional().nullable(),
    purpose_of_study: z.array(IDSchema).optional().nullable(),
    purpose_of_study_other: z.string().optional().nullable(),
    limitation_and_bias: z.string().optional().nullable(),
    data_analysis: z.string().optional().nullable(),
    data_collection: z.string().optional().nullable(),
    data_management: z.string().optional().nullable(),
    masking: IDSchema.optional().nullable(),
    intervention_name: z.string().optional().nullable(),
    intervention_description: z.string().optional().nullable(),
    intervention_control_arm_desc: z.string().optional().nullable(),
    trial_phase: IDSchema.optional().nullable(),
    allocation_concealment: IDSchema.optional().nullable(),
    allocation_concealment_other: z.string().nullable().optional(), //! Discuss
    sequence_generator: IDSchema.optional().nullable(),
    sequence_generator_other: z.string().nullable().optional(), //! Discuss
    inclusive_demographics: z.string().optional(),
    dda_approved_file: z.array(fileUploadSchema).optional().nullable(),
    dda_not_applicable: z.boolean().optional(),
    dda_reason: z.string().optional().nullable(),
    add_questionnaire: z.array(fileUploadSchema).optional().nullable(),
    data_monitoring_file: z.array(fileUploadSchema).optional().nullable(),
    sample_size_file: z.array(fileUploadSchema).optional().nullable(),
    sample_size_not_applicable: z.boolean().optional(),
    add_questionnaire_not_applicable: z.boolean().optional(),
    data_monitoring_not_applicable: z.boolean().optional(),
    inclusion_min_age: z
      .number(
        typeErrorMessages({
          required: 'Inclusion Min Age is required',
          invalid: 'Inclusion Min Age must be a number',
        }),
      )
      .min(0, 'Min Age must be at least 0')
      .max(120, 'Min Age must be at most 120')
      .nullable(),

    inclusion_max_age: z
      .number(
        typeErrorMessages({
          required: 'Inclusion Max Age is required',
          invalid: 'Inclusion Max Age must be a number',
        }),
      )
      .min(0, 'Max Age must be at least 0')
      .max(120, 'Max Age must be at most 120')
      .nullable(),
    inclusion_sex: z.enum(sexOptions),
    exclusive_demographics: z.string().optional(),
    sample_size_local: z.union([z.string(), z.number()]).nullable().optional(),
    sample_size_global: z.union([z.string(), z.number()]).optional().nullable(),
    secondary_outcome_not_applicable: z.boolean().optional(),
    intervention_detail: z
      .object({
        name: z.string().optional(),
        description: z.string().optional(),
        control_arm_description: z.string().optional(),
      })
      .optional(),
    primary_outcome: outcomeSchema,
    secondary_outcomes: z.array(outcomeSchema).max(5).optional(),
  })
  .superRefine((data, ctx) => {
    const _checkWordRange = (
      value: string | undefined | null,
      min: number,
      max: number,
      field: keyof typeof data,
      minMessage: string,
      maxMessage: string,
    ) => {
      if (!value || !value.trim()) return;

      const wordCount = value.trim().split(/\s+/).length;

      if (wordCount < min) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: minMessage,
          path: [field],
        });
      }

      if (wordCount > max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: maxMessage,
          path: [field],
        });
      }
    };

    // checkWordRange(
    //   data.inclusive_demographics,
    //   10,
    //   100,
    //   'inclusive_demographics',
    //   'Inclusion Criteria must be at least 10 words.',
    //   'Inclusion Criteria must not exceed 100 words.',
    // );

    // checkWordRange(
    //   data.exclusive_demographics,
    //   10,
    //   100,
    //   'exclusive_demographics',
    //   'Exclusion Criteria must be at least 10 words.',
    //   'Exclusion Criteria must not exceed 100 words.',
    // );
    type WordCountField = {
      field: keyof typeof data;
      min: number;
      max: number;
      message: string;
    };

    const wordCountFields: WordCountField[] = [];

    for (const { field, min, max, message } of wordCountFields) {
      const value = data[field];
      // @ts-expect-error fix later
      const wordCount = value?.trim().split(/\s+/).length || 0;

      if (value && (wordCount < min || wordCount > max)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message,
          path: [field],
        });
      }
    }

    // Age order validations
    if (
      data.inclusion_min_age !== null &&
      data.inclusion_max_age !== null &&
      data.inclusion_max_age < data.inclusion_min_age
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Max age must be greater than Min age',
        path: ['inclusion_max_age'],
      });
    }

    // Decimal places validation helper
    function hasMoreThanTwoDecimals(value: number | null) {
      if (value === null) return false;
      const str = value.toString();
      const decimalPart = str.split('.')[1];
      return decimalPart !== undefined && decimalPart.length > 2;
    }

    // Decimal places checks
    if (hasMoreThanTwoDecimals(data.inclusion_min_age)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Min age can have at most 2 decimal places',
        path: ['inclusion_min_age'],
      });
    }

    if (hasMoreThanTwoDecimals(data.inclusion_max_age)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Max age can have at most 2 decimal places',
        path: ['inclusion_max_age'],
      });
    }

    if (
      data.study_design === 'OTHER' &&
      (!data.study_design_other || data.study_design_other?.trim() === '')
    ) {
      ctx.addIssue({
        path: ['study_design_other'],
        message: 'Please specify the study design',
        code: z.ZodIssueCode.custom,
      });
    }

    if (
      !!data.sample_size_global &&
      !!data.sample_size_local &&
      data.sample_size_local > data.sample_size_global
    ) {
      ctx.addIssue({
        path: ['sample_size_global'],
        message:
          'Global sample size must be greater or equal to Nepal sample size',
        code: z.ZodIssueCode.custom,
      });
    }
    if (
      data.purpose_of_study &&
      Array.isArray(data.purpose_of_study) &&
      data.purpose_of_study.includes('OTHER')
    ) {
      const otherPurpose = data.purpose_of_study_other?.trim();

      if (!otherPurpose) {
        ctx.addIssue({
          path: ['purpose_of_study_other'],
          message: 'Please specify the purpose of study',
          code: z.ZodIssueCode.custom,
        });
      }
    }

    if (
      data.allocation_concealment === 'OTHER' &&
      !data.allocation_concealment_other?.trim()
    ) {
      ctx.addIssue({
        path: ['allocation_concealment_other'],
        message: 'Please specify the allocation concealment',
        code: z.ZodIssueCode.custom,
      });
    }

    if (
      data.sequence_generator === 'OTHER' &&
      !data.sequence_generator_other?.trim() &&
      !data.sequence_generator_other
    ) {
      ctx.addIssue({
        path: ['sequence_generator_other'],
        message: 'Please specify the sequence generator',
        code: z.ZodIssueCode.custom,
      });
    }

    if (data.study_type === 'interventional') {
      if (!data.masking) {
        ctx.addIssue({
          path: ['masking'],
          message: 'Masking is required for Interventional studies',
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.trial_phase) {
        ctx.addIssue({
          path: ['trial_phase'],
          message: 'Trial phase is required for Interventional studies',
          code: z.ZodIssueCode.custom,
        });
      }
    }
  });
