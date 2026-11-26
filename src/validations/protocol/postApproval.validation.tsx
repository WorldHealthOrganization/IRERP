import {
  POST_APPROVAL_REPORT_TYPES,
  POST_APPROVAL_SAE_REPORT_TYPES,
} from '@/constants/protocols';
import { cleanCompare } from '@pages/auth/protocols/utils/implementationPlan.utils';
import z from 'zod';
import { fileUploadSchema, IDSchema } from '../misc.validation';

export enum Seriousness {
  DEATH = 'death',
  HOSPITALIZATION = 'hospitalization',
  INCREASEDHOSPITALSTAY = 'increased_hospital_stay',
  CONGENITALANOMALY = 'congenital_anomaly',
  DISABILITY = 'disability',
  INTERVENTIONREQUIRED = 'intervention_required',
  LIFETHREATENING = 'life_threatening',
  OTHER = 'other',
}

export enum SAECause {
  DRUG = 'drug',
  DEVICE = 'device',
  VACCINE = 'vaccine',
  PROCEDURE = 'procedure',
  NOTIDENTIFIEDYET = 'not_identified_yet',
  OTHER = 'other',
}

export enum SAEOutcome {
  RESOLVED = 'resolved',
  ONGOING = 'ongoing',
}

export const participantsSchema = z
  .object({
    id: IDSchema.optional().nullable(),
    identification: z
      .string()
      .max(20, { message: 'Identification must be at most 20 characters.' })
      .min(1, { message: 'Identification is required.' }),

    age: z.number({ message: 'Age is required.' }),
    sex: z.enum(['male', 'female', 'other']),
    study_site: IDSchema.refine(
      (val) => val !== null && val !== undefined && val !== '',
      {
        message: 'Study site is required',
      },
    ),

    seriousness: z
      .enum(Object.values(Seriousness) as [string, ...string[]])
      .nullable(),
    other_seriousness: z.string().optional().nullable(),
    cause_of_death: z.string().optional().nullable(),
    treatment_taken: z.string().optional().nullable(),
    sae_cause: z
      .enum(Object.values(SAECause) as [string, ...string[]])
      .nullable(),
    other_sae_cause: z.string().optional().nullable(),
    // outcome: z.enum(Object.values(SAEOutcome) as [string, ...string[]]),
    outcome: z.enum(Object.values(SAEOutcome) as [string, ...string[]], {
      error: 'Outcome is required',
    }),

    patient_status: z.string().optional().nullable(),
    actionable_report: IDSchema,
  })
  .superRefine((data, ctx) => {
    if (!data.seriousness && !data.other_seriousness) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['seriousness'],
        message: 'Seriousness is required.',
      });
    }
    if (data.seriousness === Seriousness.OTHER) {
      if (!data.other_seriousness || data.other_seriousness.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['other_seriousness'],
          message: 'Please specify other seriousness.',
        });
      }
    }
    /** death case */
    if (data.seriousness === Seriousness.DEATH) {
      if (!data.cause_of_death || data.cause_of_death.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cause_of_death'],
          message: 'Cause of death is required.',
        });
      }
    }

    /** non death case */
    if (
      data.seriousness &&
      ![Seriousness.DEATH, Seriousness.OTHER].includes(
        data.seriousness as Seriousness,
      ) &&
      (!data.treatment_taken || data.treatment_taken.trim() === '')
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['treatment_taken'],
        message: 'Treatment taken is required.',
      });
    }
    if (
      !data.sae_cause &&
      (!data.other_sae_cause || data.other_sae_cause.trim() === '')
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sae_cause'],
        message: 'SAE cause is required.',
      });
    }

    /**Outcome ongoing case */
    if (data.outcome === SAEOutcome.ONGOING) {
      if (!data.patient_status || data.patient_status.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['patient_status'],
          message: 'Patient status is required.',
        });
      }
    }
  });

export type TSAEParticipants = z.infer<typeof participantsSchema>;

export const progressReportFieldsSchema = z.object({
  type: z.string(),
  is_applicable: z.union([z.enum(['yes', 'no']), z.boolean()]),
  description: z.string(),
});

export const postApprovalReportFormSchema = () =>
  z
    .object({
      protocol: IDSchema,
      action_title: z
        .string()
        .max(255, { message: 'Title must not exceed 255 characters.' })
        .min(1, { message: 'Title is required.' }),
      action_details: z
        .string()
        .min(1, { message: 'Description is required.' }),
      sae_report_type: z
        .enum(
          Object.values(POST_APPROVAL_SAE_REPORT_TYPES) as [
            string,
            ...string[],
          ],
        )
        .optional()
        .nullable(),
      date_of_initial_report: z.string().optional().nullable(),
      date_of_onset_of_sae: z.string().optional().nullable(),
      related_files: z
        .union([z.array(fileUploadSchema), z.array(IDSchema)])
        .optional()
        .nullable(),

      additional_notes: z.string().optional().nullable(),
      report_type: z.enum(
        Object.values(POST_APPROVAL_REPORT_TYPES) as [string, ...string[]],
      ),

      // Progress report form
      progress_reports: z
        .array(progressReportFieldsSchema)
        .optional()
        .nullable(),
      status: z.enum(['draft']).optional().nullable(),
    })
    .superRefine((data, ctx) => {
      switch (data.report_type) {
        case POST_APPROVAL_REPORT_TYPES.DEVIATION_REPORT:
          if (!data.related_files || data.related_files?.length === 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['related_files'],
              message: 'Related files is required.',
            });
          }
          break;
        case POST_APPROVAL_REPORT_TYPES.PROGRESS_REPORT:
          if (!data.related_files || data.related_files?.length === 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['related_files'],
              message: 'Progress report is required.',
            });
          }
          break;
        case POST_APPROVAL_REPORT_TYPES.SAE_REPORT:
          if (!data.sae_report_type) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['sae_report_type'],
              message: 'SAE report type is required.',
            });
          }
          if (
            !data.date_of_initial_report &&
            !!data.sae_report_type &&
            data.sae_report_type === POST_APPROVAL_SAE_REPORT_TYPES.FOLLOWUP
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['date_of_initial_report'],
              message: 'Date of initial report is required.',
            });
          }
          if (!data.date_of_onset_of_sae) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['date_of_onset_of_sae'],
              message: 'Date of onset of SAE is required.',
            });
          }
          if (
            !!data.date_of_initial_report &&
            new Date(data.date_of_initial_report) > new Date()
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['date_of_initial_report'],
              message: 'Date of initial report cannot be in the future.',
            });
          }
          if (
            !!data.date_of_onset_of_sae &&
            new Date(data.date_of_onset_of_sae) > new Date()
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['date_of_onset_of_sae'],
              message: 'Date of onset of SAE cannot be in the future.',
            });
          }
          break;
        case POST_APPROVAL_REPORT_TYPES.FINAL_REPORT:
          if (data.related_files?.length === 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['related_files'],
              message: 'Final report document is required.',
            });
          }
          break;
      }
    });

export type TPostApprovalReportForm = z.infer<
  ReturnType<typeof postApprovalReportFormSchema>
>;

const dateRequiredSchema = (message: string) =>
  z.union([z.date(), z.string()]).refine(
    (data) => {
      if (!data) {
        return false;
      }
      return true;
    },
    { message },
  );

export const protocolEditFormSchema = () =>
  z
    .object({
      enrollment_start_date: dateRequiredSchema(
        'Date of First Enrollment is required',
      ),
      enrollment_completion_date: dateRequiredSchema(
        'Anticipated Date of Last Enrollment is required',
      ),
      study_completion_date: dateRequiredSchema(
        'Anticipated Study Completion Date is required',
      ),
      recruitment_status: z.string().min(1, 'Recruitment status is required'),
    })
    .superRefine((data, ctx) => {
      const {
        enrollment_start_date,
        enrollment_completion_date,
        study_completion_date,
      } = data;

      if (
        enrollment_start_date &&
        enrollment_completion_date &&
        !cleanCompare(enrollment_start_date, enrollment_completion_date)
      ) {
        ctx.addIssue({
          path: ['enrollment_completion_date'],
          code: z.ZodIssueCode.custom,
          message:
            'Anticipated date of last enrollment must be after the date of first enrollment.',
        });
      }

      if (
        enrollment_completion_date &&
        study_completion_date &&
        !cleanCompare(enrollment_completion_date, study_completion_date)
      ) {
        ctx.addIssue({
          path: ['study_completion_date'],
          code: z.ZodIssueCode.custom,
          message:
            'Anticipated study completion date must be after the anticipated date of last enrollment.',
        });
      }
    });

export type TProtocolEditForm = z.infer<
  ReturnType<typeof protocolEditFormSchema>
>;
