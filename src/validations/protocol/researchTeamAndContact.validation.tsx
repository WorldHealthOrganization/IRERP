import {
  RESEARCH_TEAM_CONTACT_CHOICES,
  RESEARCH_TEAM_MEMBER_ROLE,
} from '@/constants/protocols';
import { wordsValidation } from '@utils/validation.utils';
import { z } from 'zod';
import { fileUploadSchema, IDSchema } from '../misc.validation';

// Shared sub-schema
const name_schema = z.object({
  first_name: z
    .string()
    .max(100, 'First name is too long')
    .optional()
    .nullable(),
  middle_name: z
    .string()
    .max(100, 'Middle name is too long')
    .optional()
    .nullable(),
  last_name: z.string().max(100, 'Last name is too long').optional().nullable(),
});

const declarationOfCOISchema = z
  .string()
  .optional()
  .nullable()
  .refine(
    (val) =>
      wordsValidation(
        {
          min: 0,
          max: 200,
          value: val as string,
        },
        { canBeEmpty: true },
      ),
    {
      message: 'Potential Conflict of Interest must not exceed 200 words.',
    },
  );

const contact_schema = z.object({
  email: z
    .string()
    .max(100, 'Email is too long')
    .optional()
    .refine((val) => {
      if (val) {
        val.match(__EMAIL_REGEX__);
      }
      return true;
    }),
  phone: z.string().max(20, 'Phone is too long').optional().nullable(),
  title: z.string().max(100, 'Title is too long').optional().nullable(),
  nationality: z.string().optional().nullable(),
  cv: z
    .union([fileUploadSchema, z.array(fileUploadSchema)])
    .optional()
    .nullable(),
  ethics_training: z
    .union([fileUploadSchema, z.array(fileUploadSchema)])
    .optional()
    .nullable(),
  profile: IDSchema.optional().nullable(),

  has_conflict_of_interest: z.enum(['yes', 'no', 'not_sure']).optional(),
  declaration_of_coi: declarationOfCOISchema,
});

const supervisor_schema = name_schema.merge(contact_schema);

const supervisors_schema = z
  .array(
    z.discriminatedUnion('is_user', [
      z.object({
        is_user: z.literal(true),
        profile: z.string().optional().nullable(),
      }),
      supervisor_schema.extend({
        is_user: z.literal(false),
      }),
    ]),
  )
  .max(3, 'Maximum 3 supervisors allowed')
  .optional()
  .superRefine((supervisors, ctx) => {
    if (supervisors) {
      supervisors.forEach((supervisor, index) => {
        if (!supervisor.is_user) {
          if (!supervisor.email?.trim()) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: [index, 'email'],
              message: 'Email is required',
            });
          }
        }
      });
    }
  });

const affiliation_schema = z.object({
  institution_name: z.string().min(1, 'Institution name is required'),
  designation: z.string().optional(),
});

const user_or_manual_schema = z
  .discriminatedUnion('is_user', [
    z.object({
      is_user: z.literal(true),
      profile: IDSchema.optional(),
      is_public_contact: z.boolean().optional(),
      is_scientific_contact: z.boolean().optional(),
      nationality: z.string().optional().nullable(),
      email: z.string().max(100, 'Email is too long').optional().nullable(),
      ...name_schema.shape,
    }),
    z.object({
      is_user: z.literal(false),
      ...name_schema.shape,
      email: z
        .string()
        .max(100, 'Email is too long')
        .optional()
        .refine((val) => {
          if (val) {
            val.match(__EMAIL_REGEX__);
          }
          return true;
        }),
      phone: z.string().max(100, 'Phone is too long').optional().nullable(),
      nationality: z.string().optional().nullable(),
      profile: z.any().optional(),
      affiliation: z
        .array(affiliation_schema)
        .optional()
        .superRefine((affiliations, ctx) => {
          const seen = new Map<string, number[]>();
          if (affiliations) {
            affiliations.forEach((affiliation, index) => {
              const name = affiliation.institution_name.trim().toLowerCase();
              if (!seen.has(name)) {
                seen.set(name, []);
              }
              seen.get(name)!.push(index);
            });
          }

          // Add an issue for all duplicates
          for (const [_name, indices] of seen.entries()) {
            if (indices.length > 1) {
              indices.forEach((i) => {
                ctx.addIssue({
                  path: [i, 'institution_name'],
                  code: z.ZodIssueCode.custom,
                  message: 'Institution name must be unique',
                });
              });
            }
          }
        }),
    }),
  ])
  .and(
    z.object({
      has_conflict_of_interest: z.enum(['yes', 'no', 'not_sure']).optional(),
      declaration_of_coi: declarationOfCOISchema,
    }),
  );

export type UserOrManualSchema = z.infer<typeof user_or_manual_schema>;

const contactChoices = Object.values(RESEARCH_TEAM_CONTACT_CHOICES) as [
  string,
  ...string[],
];

// Main schema
export const researchTeamSchema = z
  .object({
    id: IDSchema.optional().nullable(),
    protocol: IDSchema.optional().nullable(),
    role: IDSchema.optional().nullable(),
    role_other: z.string().max(255, 'Role is too long').optional().nullable(),
    // Student Research
    is_student_research: z.enum(['true', 'false']),
    student_institution: z
      .string()
      .min(1, 'Institution is required')
      .max(255, 'Institution name is too long')
      .optional()
      .nullable(),
    student_institution_country: z.string().optional().nullable(),
    academic_degree: z
      .union([IDSchema, z.literal('OTHER')])
      .optional()
      .nullable(),
    academic_degree_other: z.string().optional().nullable(),

    [RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS]: supervisors_schema,

    // PI info - only shown if user is not PI
    [RESEARCH_TEAM_MEMBER_ROLE.PRINCIPAL_INVESTIGATOR]: z
      .array(user_or_manual_schema)
      .max(2)
      .optional(),
    // Co-PI array
    [RESEARCH_TEAM_MEMBER_ROLE.CO_PRINCIPAL_INVESTIGATOR]: z
      .array(user_or_manual_schema)
      .optional(),

    // Co-Investigators
    [RESEARCH_TEAM_MEMBER_ROLE.CO_INVESTIGATOR]: z
      .array(user_or_manual_schema)
      .optional(),

    // Public contact
    team_public_contact_person: z
      .union([z.enum(contactChoices), z.literal('')])
      .optional()
      .nullable(),
    [RESEARCH_TEAM_MEMBER_ROLE.PUBLIC_CONTACT_PERSON]: user_or_manual_schema
      .and(
        z.object({
          has_conflict_of_interest: z
            .enum(['yes', 'no', 'not_sure'])
            .optional(),
          declaration_of_coi: declarationOfCOISchema,
        }),
      )
      .optional()
      .nullable(),

    // // Scientific contact
    team_scientific_contact_person: z
      .union([z.enum(contactChoices), z.literal('')])
      .optional()
      .nullable(),
    [RESEARCH_TEAM_MEMBER_ROLE.SCIENTIFIC_CONTACT_PERSON]: user_or_manual_schema
      .optional()
      .nullable(),

    contact_consent: z.boolean().optional(),
    platform_nationality: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // Other role logic
    if (data.role === 'OTHER' && !data.role_other?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['role_other'],
        message: 'Please specify your role in the research.',
      });
    }

    // If student research, institution & degree required
    if (data.is_student_research === 'true') {
      if (!data.student_institution) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['student_institution'],
          message: 'Institution is required for student research',
        });
      }
      if (!data.academic_degree) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['academic_degree'],
          message: 'Degree is required',
        });
      }
      if (
        data.academic_degree === 'OTHER' &&
        !data.academic_degree_other?.trim()
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['academic_degree_other'],
          message: 'Please specify your degree program',
        });
      }
      if (
        !data?.[RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS] ||
        data?.[RESEARCH_TEAM_MEMBER_ROLE.SUPERVISORS].length === 0
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['supervisors'],
          message: 'At least one supervisor is required',
        });
      }
    }

    // Contact consents
    if (
      data.team_public_contact_person &&
      data.team_public_contact_person !==
        RESEARCH_TEAM_CONTACT_CHOICES.USE_MY_DETAILS &&
      data.contact_consent === false
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contact_consent'],
        message:
          'You need to confirm that you obtained permission to share this data.',
      });
    }

    if (
      data.team_scientific_contact_person &&
      data.team_scientific_contact_person !==
        RESEARCH_TEAM_CONTACT_CHOICES.USE_MY_DETAILS &&
      data.contact_consent === false
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contact_consent'],
        message:
          'You need to confirm that you obtained permission to share this data.',
      });
    }
  });
