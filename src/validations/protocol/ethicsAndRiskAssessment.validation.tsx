import { z } from 'zod';
import { fileUploadSchema, IDSchema } from '../misc.validation';

export const EthicsAndRiskAssessmentSchema = z
  .object({
    id: IDSchema.optional(),
    protocol: IDSchema.nullable(),
    has_human_subjects: z.union([z.string(), z.boolean()]).optional(),
    has_safeguard: z.union([z.string(), z.boolean()]).optional(),
    vulnerable_group: z.array(z.string()).optional(),
    has_conflict_of_interest: z.union([z.string(), z.boolean()]).optional(),
    participant_involved: z.array(z.string()).optional(),
    sae_compensation_serious: IDSchema.optional().nullable(),
    anticipated_risk: z.string().optional(),
    participants_reimbursed: z
      .enum(['none', 'monetary', 'non_monetary', 'both'])
      .optional(),
    anticipated_benefits: z.array(z.string()).optional().nullable(),
    sae_compensation_normal: IDSchema.optional().nullable(),
    consent_document: z
      .union([z.array(fileUploadSchema), z.array(IDSchema)])
      .optional()
      .nullable(),
    consent_document_in_local_language: z
      .union([z.array(fileUploadSchema), z.array(IDSchema)])
      .optional()
      .nullable(),
    compensation_plan: z
      .union([z.array(fileUploadSchema), z.array(IDSchema)])
      .optional()
      .nullable(),
    compensation_plan_description: z.string().optional(),
    compensation_plan_not_applicable: z.boolean().optional(),
    consent_type: z.string().optional(),
    participant_cost_bearer: z.array(z.string()).optional(),
    consent_obtainers: z.array(IDSchema).optional().nullable(),
    participant_category: z.array(IDSchema).optional().nullable(),
    language_of_consent: z.array(IDSchema).optional().nullable(),
    consent_obtainer_specify: z.string().optional(),
    consent_description: z.string().optional().nullable(),
    has_informed_consent: IDSchema.optional().nullable(),
    consent_language: z.string().optional(),
    additional_language: z.string().optional(),
    costs_bearer: z.string().optional(),
    other_participant_cost_bearer: z.string().optional().nullable(),
    costs_bearer_specify: z.string().optional(),

    free_treatment: z.enum(['yes', 'no', 'not_applicable']),

    ancillary_care: z.enum(['yes', 'no', 'not_applicable']),
    medical_treatment_until_causality: z.enum(['yes', 'no', 'not_applicable']),

    conflict_of_interest_description: z
      .string()
      .max(200, 'Must be 200 words or fewer')
      .optional(),

    // Procedures (Boolean flags)
    use_of_new_medical_treatment: z
      .union([z.string(), z.boolean()])
      .optional()
      .nullable(),
    collection_bio_samples: z
      .union([z.string(), z.boolean()])
      .optional()
      .nullable(),
    is_shipped_outside: z
      .union([z.string(), z.boolean()])
      .optional()
      .nullable(),
    shipping_reason: z.string().nullable().optional().nullable(),
    use_of_ionizing_radiation: z
      .union([z.string(), z.boolean()])
      .optional()
      .nullable(),
    involvement_of_pain: z
      .union([z.string(), z.boolean()])
      .optional()
      .nullable(),
    collection_of_sensitive_data: z
      .union([z.string(), z.boolean()])
      .optional()
      .nullable(),
    other_language: z.string().nullable().optional(),
    use_of_assisted_reproductive_tech: z
      .union([z.string(), z.boolean()])
      .optional()
      .nullable(),
    genetic_genomic_research: z
      .union([z.string(), z.boolean()])
      .optional()
      .nullable(),
    stem_cell_research: z
      .union([z.string(), z.boolean()])
      .optional()
      .nullable(),
    biosafety_risk: z.union([z.string(), z.boolean()]).optional().nullable(),
    reimbursement_expenditure: z.string().nullable().optional(),
    reimbursement_inducement: z.string().nullable().optional(),
    reimbursement_incentive: z.string().nullable().optional(),
    other_consent_obtainer: z.string().nullable().optional(),
    other_participant_category: z.string().nullable().optional(),
    // Risk level and applicability
    participant_risk_level: z.string().nullable(),
    risk_applies_to: z.array(z.string()).optional(),

    // Vulnerable flags (booleans)
    vulnerable_flags: IDSchema.optional().nullable(),
    type_of_consents: z.array(IDSchema).optional().nullable(),
    safeguard: z.string().optional().nullable(),
    confidentiality_of_data: z.string().optional().nullable(),
    communication_of_changes: z.string().optional().nullable(),

    aefi_compensation: z.enum(['yes', 'no', 'not_applicable']).optional(),
  })
  .superRefine((val, ctx) => {
    if (
      val.language_of_consent?.includes('OTHER') &&
      val.other_language?.trim() === ''
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please specify the language of Consent Form',
        path: ['other_language'],
      });
    }
    if (val.has_human_subjects === 'yes') {
      if (
        Array.isArray(val.participant_category) &&
        val.participant_category.length === 0
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Participant Category is required',
          path: ['participant_category'],
        });
      }
    }
    const riskLevels = ['63', '64'];

    if (riskLevels.includes(val.participant_risk_level ?? '')) {
      if (!val.risk_applies_to || val.risk_applies_to.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'At least one applicable risk is required',
          path: ['risk_applies_to'],
        });
      }
    }

    if (val.is_shipped_outside === 'yes') {
      if (val.shipping_reason?.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Shipping reason is required when there is shipping',
          path: ['shipping_reason'],
        });
      }
    }
    if (val.has_safeguard === 'yes') {
      if (val.safeguard?.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Safeguard is required when there is a vulnerable group',
          path: ['safeguard'],
        });
      }
    }
  });

export type TEthicsAndRiskAssessment = z.infer<
  typeof EthicsAndRiskAssessmentSchema
>;
