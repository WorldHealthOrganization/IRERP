import { STUDY_DESIGN_TYPES } from '@/constants/protocols';
import { cleanCompare } from '@pages/auth/protocols/utils/implementationPlan.utils';
import { z } from 'zod';
import { IDSchema } from '../misc.validation';

const siteInstitutionSchema = z.object({
  institution: z.string().optional().nullable(),
  institution_name: z.string().optional(),
  name: z.string().optional(),
  no_bed_not_applicable: z.boolean().optional(),
  no_bed: z
    .union([z.number(), z.string()])
    .refine(
      (val) => {
        if (!val) return true;
        if (val && val !== '' && val !== null && val !== undefined) {
          const num = Number(val);

          return num <= 10000;
        }
        return true;
      },
      {
        message: 'Number of beds is too large. Please enter smaller number.',
      },
    )
    .optional()
    .nullable(),
  contact_person_name: z.string().optional().nullable(),
  contact_person_phone: z.string().optional().nullable(),
  is_key_institute: z.boolean().optional(),
  contact_person_email: z
    .string()
    .optional()
    .nullable()
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: 'Invalid email format',
    }),
});

export const ImplementationPlanSchema = ({
  studyType,
}: {
  studyType?: string;
}) =>
  z
    .object({
      protocol: IDSchema.optional(),
      id: IDSchema.optional(),

      // 1. Project Timeline
      enrollment_start_date: z
        .union([z.date(), z.string()])
        .optional()
        .nullable(),
      enrollment_completion_date: z
        .union([z.date(), z.string()])
        .optional()
        .nullable(),
      study_completion_date: z
        .union([z.date(), z.string()])
        .optional()
        .nullable(),

      recruitment_status: z.string().optional().nullable(),
      recruitment_status_display: z.string().optional(),
      recruitment_status_other: z
        .string()
        .max(255, {
          message: 'Ensure this field has no more than 255 characters.',
        })
        .optional(),

      // 2. Countries of Recruitment
      is_multi_country_research: z.string().optional(),
      research_countries: z.array(z.string()).optional(),

      // 3. Research Site Details
      nationwide_site: z.string().optional(),
      research_implementation_place: z.string().optional().nullable(),
      research_implementation_type: z.string().optional(),
      provinces: z.array(z.string()).optional(),
      is_multisite: z.string().optional(),
      site_institutions: z.array(siteInstitutionSchema),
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
      if (
        !!studyType &&
        studyType === STUDY_DESIGN_TYPES.INTERVENTIONAL &&
        !!data.recruitment_status &&
        data.recruitment_status === 'other' &&
        data?.recruitment_status_other?.trim() === ''
      ) {
        ctx.addIssue({
          path: ['recruitment_status_other'],
          code: z.ZodIssueCode.custom,
          message:
            'Please specify the recruitment status when "Other" is selected.',
        });
      }

      data.site_institutions?.forEach((site, index) => {
        if (
          site.no_bed_not_applicable === false &&
          (site.no_bed === null ||
            site.no_bed === undefined ||
            site.no_bed === '')
        ) {
          ctx.addIssue({
            path: ['site_institutions', index, 'no_bed'],
            code: z.ZodIssueCode.custom,
            message:
              'Please provide the number of beds if this site has beds available.',
          });
        }
      });

      const isMultisiteSectionVisible =
        data.is_multisite === 'yes' &&
        (data.research_implementation_type ===
          'through_research_institutions' ||
          data.research_implementation_place === 'hospital');

      if (isMultisiteSectionVisible && data.site_institutions?.length < 2) {
        ctx.addIssue({
          path: ['site_institutions'],
          code: z.ZodIssueCode.custom,
          message:
            'Please add at least two (2) site institutions for a multi-site study.',
        });
      }
    });
