import { isEmptyArray, isNotEmptyArray } from '@utils/array.utils';
import { t } from '@utils/translation';
import { handleInvalidUnionErrors } from '@utils/validation.utils';
import { Params } from 'react-router-dom';
import { z } from 'zod';
import { accrediationSchema } from './accrediation.validation';
import { Institution } from './institution.validation';
import {
  addressSchema,
  fileUploadSchema,
  IDSchema,
  phoneNumberSchema,
  TFile,
} from './misc.validation';
import { TUser } from './user.validation';
import { validateRequired } from './utils.validation';

/**
 *
 * ? IRC form individual field Schemas and Types
 *
 */

export const websiteSchema = z
  .string()
  .optional()
  .nullable()
  .superRefine((val, ctx) => {
    if (val === null || val === undefined || val.trim() === '') {
      return;
    }

    // Length validation
    if (val.length > 255) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_big,
        maximum: 255,
        origin: 'string',
        inclusive: true,
        message: 'Please enter a valid website URL (maximum 255 characters).',
      });
    }

    // URL format validation
    const isValidWebsite =
      /^(https?:\/\/)?([a-zA-Z0-9-_]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/;

    if (typeof val !== 'string' || !isValidWebsite.test(val)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please enter a valid website URL.',
      });
    }
  });

export const ircNameSchema = z
  .string()
  .min(1, {
    message: t('irc.validations.irc_name'),
  })
  .max(255, {
    message: t('irc.validations.name_length'),
  });

const juridictionDepartmentNameSchema = z
  .string()
  .max(155, {
    message: t('irc.validations.juridiction_department_name_length'),
  })
  .superRefine((val, ctx) => {
    if (/^\s/.test(val)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t('irc.validations.no_leading_spaces'),
      });
    }
  })
  .optional()
  .nullable();

const juridictionDepartmentUrlSchema = z
  .string()
  .optional()
  .nullable()
  .superRefine((val, ctx) => {
    if (val === null || val === undefined || val.trim() === '') {
      return;
    }
    // Length validation
    if (val.length > 255) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_big,
        maximum: 255,
        origin: 'string',
        inclusive: true,
        message: 'Please enter a valid website URL (maximum 255 characters).',
      });
    }

    // URL format validation
    const isValidWebsite =
      /^(https?:\/\/)?([a-zA-Z0-9-_]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/;

    if (typeof val !== 'string' || !isValidWebsite.test(val)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please enter a valid website URL.',
      });
    }
  });

export const juridictionFieldsSchema = ({
  juridictionScope,
}: {
  juridictionScope: string;
}) =>
  z.object({
    juridiction_department_name:
      juridictionScope === 'department'
        ? juridictionDepartmentNameSchema
        : z.string().optional().nullable(),
    juridiction_department_url: juridictionDepartmentUrlSchema,
  });

/**
 *
 * ? Institutional Profile Schemas and Types
 *
 */

export const institutionalProfileSchema = ({ params }: { params?: Params }) =>
  z
    .object({
      irc_id: IDSchema,
      is_new_irc: z.boolean().optional().nullable(),
      authority_letter: z
        .union([fileUploadSchema, z.array(fileUploadSchema)], {
          error: handleInvalidUnionErrors({
            messages: {
              invalidUnionMessage:
                'Please select a valid authority letter format',
              invalidTypeMessage: 'Invalid authority letter type',
            },
          }),
        })
        .refine(
          (val) => {
            return params?.type === 'edit'
              ? Array.isArray(val)
                ? isNotEmptyArray(val)
                : (val as TFile)?.file
              : true;
          },
          {
            message: 'Authority letter is required',
          },
        )
        .optional(),
      irc_registration_document: z
        .union([fileUploadSchema, z.array(fileUploadSchema)], {
          error: handleInvalidUnionErrors({
            messages: {
              invalidUnionMessage:
                'Please select a valid registration document format',
              invalidTypeMessage: 'Invalid registration document type',
            },
          }),
        })
        .optional(),
      institution: z
        .string({ message: t('irc.validations.institution') })
        .min(1, {
          message: t('irc.validations.institution'),
        })
        .refine((value) => value !== null, {
          message: t('irc.validations.institution'),
        }),
      institute_nature: z.string().optional(),
      institute_type: z.string().nullable().optional(),
      website: websiteSchema,
      irc_logo: z
        .union([fileUploadSchema, z.array(fileUploadSchema)], {
          error: handleInvalidUnionErrors({
            messages: {
              invalidUnionMessage: 'Please select a valid logo format',
              invalidTypeMessage: 'Invalid logo type',
            },
          }),
        })
        .optional(),
    })
    .superRefine((data, ctx) => {
      if (params?.type === 'register' || params?.type === 'onboard') {
        if (!data.institute_nature) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['institute_nature'],
            message: 'Legal nature of institution is required',
          });
        }

        if (!data.institute_type) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['institute_type'],
            message: 'Type of institution is required',
          });
        }
      }

      if (params?.type === 'edit' && data?.is_new_irc === false) {
        if (
          Array.isArray(data?.irc_registration_document)
            ? isEmptyArray(data?.irc_registration_document)
            : !(data?.irc_registration_document as TFile)?.file
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['irc_registration_document'],
            message: 'Proof of registration is required',
          });
        }
      }
    });

export type InstitutionalProfile = z.infer<
  ReturnType<typeof institutionalProfileSchema>
> & { irc_id: ID };

/**
 *
 * ? IRC Detail Schemas and Types
 *
 */

export const ircDetailForm_Details = z.discriminatedUnion('juridiction_scope', [
  z.object({
    juridiction_scope: z.literal('institution'),
    name: ircNameSchema,
    is_name_unique: z.boolean().optional().nullable(),
    estd_year: z.union([z.number(), z.string()]).optional(),
    scope_non_intervention: z.boolean().optional(),
    scope_intervention: z.boolean().optional(),
    address_id: IDSchema.nullable().optional(),
  }),
  z.object({
    juridiction_scope: z.literal('department'),
    juridiction_department_name: juridictionDepartmentNameSchema,
    juridiction_department_url: juridictionDepartmentUrlSchema,
    name: ircNameSchema,
    is_name_unique: z.boolean().optional().nullable(),
    estd_year: z.union([z.number(), z.string()]).optional(),
    scope_non_intervention: z.boolean().optional(),
    scope_intervention: z.boolean().optional(),
    address_id: IDSchema.nullable().optional(),
  }),
]);

export const committeeSchema = z.object({
  committee: z.string().nullable().optional(),
});

export const accrediationsDetailsSchema = z.object({
  accrediting_agency: z.string().nullable().optional(),
  year: z.union([z.number(), z.string()]).optional(),
});

export const contactPersonSchema = z.object({
  institution: IDSchema.optional(),
  first_name: z
    .string()
    .max(50, {
      message:
        'First name is too long. The maximum allowed length is 50 characters.',
    })
    .refine((val) => val.trim() !== '', { message: 'First name is required' }),
  middle_name: z
    .string()
    .max(50, {
      message:
        'Middle name is too long. The maximum allowed length is 50 characters.',
    })
    .optional()
    .nullable(),
  last_name: z
    .string()
    .max(50, {
      message:
        'Last name is too long. The maximum allowed length is 50 characters.',
    })
    .refine((val) => val.trim() !== '', {
      message: 'Last name is required',
    }),
  honorific: z
    .string()
    .max(255, {
      message:
        'Designation is too long. The maximum allowed length is 255 characters.',
    })
    .optional(),
  email: z
    .string()
    .min(1, {
      message: 'Email is required',
    })
    .max(128, {
      message:
        'Email is too long. The maximum allowed length is 128 characters.',
    })
    .email({
      message: 'Email format is invalid. Please enter a valid email.',
    }),
  // .refine(
  //   (value) => {
  //     if (!value) return true;

  //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  //     return emailRegex.test(value);
  //   },
  //   { message: 'Invalid email address format' },
  // ),

  phone: phoneNumberSchema.optional().nullable(),
  is_same_contact_person: z.boolean().default(false).optional(),
});

export type ContactPerson = z.infer<typeof contactPersonSchema>;

export const ircAddressSchema = z.object({
  country: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  street_address: z
    .string()
    .max(255, { message: t('irc.validations.street_address_too_long') })
    .optional()
    .nullable(),
  room_no: z
    .string()
    .max(55, { message: t('irc.validations.room_no_too_long') })
    .optional()
    .nullable(),
});

export const ircDetailSchema = z
  .intersection(
    ircDetailForm_Details,
    z.discriminatedUnion('is_primary_contact_same_with_hod', [
      z
        .object({
          is_primary_contact_same_with_hod: z.literal(true),

          // Accrediations details
          is_accredited: z.boolean(),
          accrediations: z.array(accrediationsDetailsSchema),
          // Address of IRC
          is_irc_located_outside_institute: z.boolean(),
          // Head of institute/dept
          director: contactPersonSchema,
        })
        .merge(committeeSchema)
        .merge(ircAddressSchema),
      z
        .object({
          is_primary_contact_same_with_hod: z.literal(false),

          // Accrediations details
          is_accredited: z.boolean(),
          accrediations: z.array(accrediationsDetailsSchema),
          // Address of IRC
          is_irc_located_outside_institute: z.boolean(),
          // Head of institute/dept
          director: contactPersonSchema,
          // Primary contact
          contact_person: contactPersonSchema,
        })
        .merge(committeeSchema)
        .merge(ircAddressSchema),
    ]),
  )
  .superRefine((data, ctx) => {
    if (
      data?.name &&
      typeof data?.is_name_unique === 'boolean' &&
      !data.is_name_unique
    ) {
      ctx.addIssue({
        path: ['name'],
        code: z.ZodIssueCode.custom,
        message: 'The IRC name already exists. Please choose a different name.',
      });
    }

    if (data.is_primary_contact_same_with_hod === false) {
      // if (
      //   data?.contact_person?.phone &&
      //   !(data?.contact_person?.phone.split('-')[1].length === 10)
      // ) {
      //   ctx.addIssue({
      //     code: z.ZodIssueCode.custom,
      //     path: ['contact_person.phone'],
      //     message: t('irc.validations.phone'),
      //   });
      // }
      if (!data.contact_person?.first_name) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['contact_person.first_name'],
          message: 'First name is required',
        });
      }
      if (!data.contact_person?.last_name) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['contact_person.last_name'],
          message: 'Last name is required',
        });
      }
      validateRequired(
        data.contact_person?.email,
        ['contact_person.email'],
        t('irc.validations.email'),
        ctx,
      );
    }
    if (data?.is_irc_located_outside_institute === true) {
      validateRequired(
        data.country,
        ['country'],
        t('irc.validations.country'),
        ctx,
      );
      validateRequired(data.state, ['state'], t('irc.validations.state'), ctx);
      validateRequired(data.city, ['city'], t('irc.validations.city'), ctx);
      // validateRequired(
      //   data?.street_address as string | number | boolean | undefined,
      //   ['street_address'],
      //   t('irc.validations.street_address'),
      //   ctx,
      // );
    }
    if (data?.juridiction_scope === 'department') {
      validateRequired(
        data?.juridiction_department_name as
          string | number | boolean | undefined,
        ['juridiction_department_name'],
        t('irc.validations.juridiction_department_name'),
        ctx,
      );
    }
    if ('scope_intervention' in data && 'scope_non_intervention' in data) {
      if (!data.scope_intervention && !data.scope_non_intervention) {
        validateRequired(
          data.scope_intervention,
          ['research_scope'],
          t('irc.validations.research_scope'),
          ctx,
        );
        // validateRequired(
        //   data.scope_non_intervention,
        //   ['research_scope'],
        //   t('irc.validations.research_scope'),
        //   ctx,
        // );
      }
    }
  });

export type IrcDetailsType = z.infer<typeof ircDetailSchema> & {
  ircID?: ID;
  institution?: Institution;
};

/**
 * ? IRC Organogram Schemas and Types
 */

export const ircOrganogramSchema = ({ params }: { params?: Params }) =>
  z.object({
    institute_organogram: z
      .union(
        [z.array(fileUploadSchema), fileUploadSchema, z.array(z.number())],
        {
          error: handleInvalidUnionErrors({
            messages: {
              invalidUnionMessage: 'Please select a valid organogram format',
              invalidTypeMessage: 'Invalid organogram type',
            },
          }),
        },
      )
      .refine(
        (val) => {
          return ['edit', 'update', 'renewal'].includes(params?.type as string)
            ? Array.isArray(val)
              ? isNotEmptyArray(val)
              : (val as TFile)?.file
            : true;
        },
        {
          message: 'Organogram  is required',
        },
      )
      .optional()
      .nullable(),
  });

export type IrcOrganogram = z.infer<ReturnType<typeof ircOrganogramSchema>>;

/**
 *
 * ? IRC Supporting Documents Schemas and Types
 */

export const ircDocumentSchema = (params?: Params) =>
  z
    .object({
      // Supporting-document record id, set when editing an existing one
      id: IDSchema.optional(),
      irc: IDSchema,
      current_form_type: z
        .enum(['register', 'renewal', 'onboard'])
        .optional()
        .nullable(),
      commitment_letter: z.union(
        [z.array(fileUploadSchema), fileUploadSchema, z.array(z.number())],
        {
          error: handleInvalidUnionErrors({
            messages: {
              invalidUnionMessage:
                'Please select a valid commitment letter format',
              invalidTypeMessage: 'Invalid commitment letter type',
            },
          }),
        },
      ),
      office_photos: z
        .union(
          [z.array(fileUploadSchema), fileUploadSchema, z.array(z.number())],
          {
            error: handleInvalidUnionErrors({
              messages: {
                invalidUnionMessage:
                  'Please select a valid office photo format',
                invalidTypeMessage: 'Invalid office photo type',
              },
            }),
          },
        )
        .refine(
          (val) => {
            return ['edit', 'renew', 'update'].includes(params?.type as string)
              ? Array.isArray(val)
                ? isNotEmptyArray(val)
                : (val as TFile)?.file
              : true;
          },
          {
            message: 'Office space photos is required',
          },
        ),
      meeting_room_photos: z
        .union(
          [z.array(fileUploadSchema), fileUploadSchema, z.array(z.number())],
          {
            error: handleInvalidUnionErrors({
              messages: {
                invalidUnionMessage:
                  'Please select a valid meeting room photo format',
                invalidTypeMessage: 'Invalid meeting room photo type',
              },
            }),
          },
        )
        .refine(
          (val) => {
            return ['edit', 'renew', 'update'].includes(params?.type as string)
              ? Array.isArray(val)
                ? isNotEmptyArray(val)
                : (val as TFile)?.file
              : true;
          },
          {
            message: 'Meeting room photos is required',
          },
        ),
      payment_proof: z
        .union(
          [z.array(fileUploadSchema), fileUploadSchema, z.array(z.number())],
          {
            error: handleInvalidUnionErrors({
              messages: {
                invalidUnionMessage:
                  'Please select a valid payment proof format',
                invalidTypeMessage: 'Invalid payment proof type',
              },
            }),
          },
        )
        .optional()
        .nullable(),
      currency: z.string().optional().nullable(),
      paid_amount: z
        .union([z.string(), z.number()])
        .refine(
          (val) => {
            const newVal = val.toString();
            const amount = newVal?.split('_')[1] ? newVal?.split('_')[1] : null;
            if (!amount) {
              return true;
            }

            return amount.length <= 9;
          },
          {
            message: 'Paid amount must not be greater than 999 millions',
          },
        )
        .optional(),
      storage_facility_photos: z
        .union(
          [z.array(fileUploadSchema), fileUploadSchema, z.array(z.number())],
          {
            error: handleInvalidUnionErrors({
              messages: {
                invalidUnionMessage:
                  'Please select a valid storage facility photo format',
                invalidTypeMessage: 'Invalid storage facility photo type',
              },
            }),
          },
        )
        .refine(
          (val) => {
            return ['edit', 'renew', 'update'].includes(params?.type as string)
              ? Array.isArray(val)
                ? isNotEmptyArray(val)
                : (val as TFile)?.file
              : true;
          },
          {
            message: 'Storage facility photos is required',
          },
        ),
      submission_notes: z.string().optional().nullable(),
      renewal: z
        .object({
          renewal_id: IDSchema.nullable().optional(),
          commitment_letter: z
            .union([z.array(fileUploadSchema), fileUploadSchema], {
              error: handleInvalidUnionErrors({
                messages: {
                  invalidUnionMessage:
                    'Please select a valid Commitment Letter format',
                  invalidTypeMessage: 'Invalid Commitment Letter type',
                },
              }),
            })
            .optional()
            .nullable(),
          payment_proof: z
            .union([z.array(fileUploadSchema), fileUploadSchema], {
              error: handleInvalidUnionErrors({
                messages: {
                  invalidUnionMessage:
                    'Please select a valid payment proof format',
                  invalidTypeMessage: 'Invalid payment proof type',
                },
              }),
            })
            .optional()
            .nullable(),
        })
        .optional(),
    })
    .superRefine((data, ctx) => {
      const paymentProof = data?.payment_proof;
      if (
        ['edit', 'renew'].includes(params?.type as string) &&
        data?.current_form_type !== 'renewal' &&
        (Array.isArray(paymentProof)
          ? isEmptyArray(paymentProof)
          : !(paymentProof as TFile)?.file)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['payment_proof'],
          message: 'Payment proof is required',
        });
      }

      if (
        ['edit', 'renew', 'update'].includes(params?.type as string) &&
        data?.current_form_type
      ) {
        if (
          data?.current_form_type === 'register'
            ? Array.isArray(data?.commitment_letter)
              ? isEmptyArray(data?.commitment_letter)
              : !(data?.commitment_letter as TFile)?.file
            : false
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['commitment_letter'],
            message: 'Commitment letter is required',
          });
        }

        if (data?.current_form_type === 'renewal') {
          if (
            Array.isArray(data?.renewal?.commitment_letter)
              ? isEmptyArray(data?.renewal?.commitment_letter)
              : !(data?.renewal?.commitment_letter as TFile)?.file
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['renewal.commitment_letter'],
              message: 'Commitment letter is required',
            });
          }

          if (
            Array.isArray(data?.renewal?.payment_proof)
              ? isEmptyArray(data?.renewal?.payment_proof)
              : !(data?.renewal?.payment_proof as TFile)?.file
          ) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['renewal.payment_proof'],
              message: 'Payment proof is required',
            });
          }

          const paidAmt = data?.paid_amount?.toString();
          const amount = paidAmt?.split('_')[1]
            ? Number(paidAmt?.split('_')[1])
            : null;

          if (!amount) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['paid_amount'],
              message: 'Paid amount is required',
            });
          }
        }
      }
    });
export type IrcDocument = z.infer<ReturnType<typeof ircDocumentSchema>>;

// Old
export const approvingAuthoritySchema = z.object({
  irc: IDSchema,
  authority_name: z.string(),
  authority_date: z.string(),
  authority_number: z.string(),
});

export const ircCommitteeSchema = z.object({
  committee: IDSchema,
  id: IDSchema,
  irc: IDSchema,
  irc_name: z.string(),
  committee_name: z.string(),
});
export type IRCCommittee = z.infer<typeof ircCommitteeSchema>;

export const researchTypeDetailSchema = z.object({
  id: IDSchema,
  name: z.string(),
  description: z.string(),
});
export type TResearchTypeDetail = z.infer<typeof researchTypeDetailSchema>;

const researchInfoSchema = z.object({
  id: z.number(),
  has_engaged_in_research: z.boolean(),
  has_students_in_research: z.boolean(),
  is_teaching_facility: z.boolean(),
  engaged_faculty_member: z.number(),
  non_student_research_project: z.number(),
  student_research_project: z.number(),
  avg_research_budget: z.string(),
  ethics_trained_members: z.number().min(0).max(100), // Percentage values, assuming between 0-100%
  phd_holders: z.number(),
  scope_non_intervention: z.boolean(),
  scope_intervention: z.boolean(),
  department_name: z.string().nullable(), // Can be null
  institution: z.number(),
  research_types: z.array(z.string()), // Assuming research types are an array of strings
  research_type_detail: z.array(researchTypeDetailSchema).optional(),
});
export type TResearchInfo = z.infer<typeof researchInfoSchema>;

export const ircMemberOrg = z.object({
  id: z.string().optional(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  image: z.string().optional(),
  training_certificates: z.array(
    z.object({
      label: z.string().optional(),
    }),
  ),
  institutions: z
    .array(
      z.object({
        designation: z.string().optional(),
      }),
    )
    .optional(),
  technical_expertise: z.string().optional(),
  appointment_letter: z.string().optional(),
  gender: z.string().optional(),
  designation: z.string(),
  technicalExpertise: z.string(),
  active_role: z.string().optional(),
});
export type IrcMemberSchema = z.infer<typeof ircMemberOrg>;

export const ircSchemaOg = z.intersection(
  institutionalProfileSchema({}),
  z.object({
    accreditation: z.array(accrediationSchema.partial()).optional(),
    address: addressSchema.partial().optional(),
    already_have_irc: z.boolean().optional(),
    approved_by_relevant_authority: z.boolean().optional(),
    approving_authority: z
      .array(z.union([IDSchema, approvingAuthoritySchema.partial()]))
      .optional(),
    commitment_letter: z
      .array(
        z.union([IDSchema, fileUploadSchema], {
          error: handleInvalidUnionErrors({
            messages: {
              invalidUnionMessage:
                'Please select a valid commitment letter format',
              invalidTypeMessage: 'Invalid commitment letter type',
            },
          }),
        }),
      )
      .optional(),
    contact_person: z
      .array(z.union([IDSchema, contactPersonSchema]))
      .optional(),
    created_at: z.string().optional(),
    created_by_fullname: z.string().optional(),
    director: z.union([IDSchema, contactPersonSchema]).optional(),
    estd_date: z.string().optional(),
    expedited: z.boolean().optional(),
    id: IDSchema,
    institute_organogram: z
      .union([IDSchema, fileUploadSchema], {
        error: handleInvalidUnionErrors({
          messages: {
            invalidUnionMessage: 'Please select a valid organogram format',
            invalidTypeMessage: 'Invalid organogram type',
          },
        }),
      })
      .optional(),
    irc_committee: z.array(z.union([IDSchema, ircCommitteeSchema])),
    irc_count: z.number().optional(),
    irc_member: z.array(z.union([IDSchema, ircMemberOrg])).optional(),
    irc_regd_date: z.string().optional(),
    irc_status: z.string().optional(),
    irc_type: z.string().optional(),
    is_accredited: z.boolean().optional(),
    is_draft: z.boolean().optional(),
    is_irc_located_outside_institute: z.boolean().optional(),
    is_new_irc: z.boolean().optional(),
    jurisdiction_department_name: z.string().optional(),
    jurisdiction_scope: z.string().optional(),
    marked_for_physical_visit: z.boolean().optional(),
    name: z.string().optional(),
    juridiction_scope: z.string().optional(),
    juridiction_department_name: z.string().optional(),
    estd_year: z.string().optional(),
    registration_fee: z.string().optional(),
    rejected_remarks: z.string().optional(),
    request_type: z.string().optional(),
    research_info: z.array(z.union([IDSchema, researchInfoSchema])).optional(),
    room_no: z.string().optional(),
    stage: z.string().optional(),
    submission_note: z.string().optional(),
    supporting_document: ircDocumentSchema().optional(),
    updated_at: z.string().optional(),
    submission_date: z.string().optional(),
    // filters
    status: z.string().optional(),
    completed_physical_visit: z.boolean().optional(),
    scheduled_for_deactivation: z.boolean().optional(),
  }),
);

export type IRCListItem = {
  id: ID;
  name: string;
  institution_name: string;
  // District of the IRC's institute (shown as "Institute, District")
  institution_district?: string | null;
  request_type: string;
  expedited: boolean;
  stage: string;
  submission_date: string;
  irc_member_count: number;
  status: string;
  marked_for_physical_visit: boolean;
  is_compliant: boolean;
  rejected_date: string;
  deactivated_date: string;
};

export const ircRegisterType = z.object({
  irc_register_type: z.string(),
});
export type TIrcRegisterType = z.infer<typeof ircRegisterType>;

export const maxValueValidation = (maxValue: number, message: string) =>
  z.union([z.string(), z.number()]).refine((val) => {
    if (!val || val === null || val === undefined) {
      return true;
    }
    return Number(val) <= maxValue;
  }, message);

export const ircResearchSchema = (params?: Params) =>
  z
    .object({
      id: IDSchema.optional(),
      irc: IDSchema.optional(),
      has_engaged_in_research: z.string().optional(),
      institution: IDSchema.optional().nullable(),
      is_teaching_facility: z.boolean().optional(),
      dynamic_irc: z.string().optional(),
      minimum_researcher_number: z.number().optional(),
      engaged_faculty_member: maxValueValidation(
        9999,
        'Faculty involved in research members must not be greater than 9999',
      )
        .nullable()
        .optional(),
      ethics_trained_members: maxValueValidation(
        9999,
        'Faculty trained in research ethics must not be greater than 9999',
      )
        .nullable()
        .optional(),
      phd_holders: maxValueValidation(
        9999,
        'PHD holders must not be greater than 9999',
      )
        .nullable()
        .optional(),
      student_research_project: maxValueValidation(
        9999,
        'Student research projects must not be greater than 9999',
      )
        .nullable()
        .optional(),
      non_student_research_project: maxValueValidation(
        1000,
        'Non student research projects must not be greater than 1000',
      )
        .nullable()
        .optional(),
      research_documents: z
        .union([fileUploadSchema, z.array(fileUploadSchema)], {
          error: handleInvalidUnionErrors({
            messages: {
              invalidUnionMessage:
                'Please select a valid research document format',
              invalidTypeMessage: 'Invalid research document type',
            },
          }),
        })
        .optional(),
      avg_research_budget: z.string().optional().nullable(),
      research_types: z.array(z.number()).optional(),
      research_type_detail: z.array(researchTypeDetailSchema).optional(),
      scope_non_intervention: z.boolean().optional(),
      scope_intervention: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
      if (
        data.has_engaged_in_research === 'false' ||
        !data.has_engaged_in_research
      ) {
        return;
      }

      // Validations for post approval edit
      if (params?.type && params?.type === 'update') {
        if (!data?.engaged_faculty_member) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['engaged_faculty_member'],
            message: 'Faculty involved in research members is required.',
          });
        }

        if (!data?.ethics_trained_members) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['ethics_trained_members'],
            message: 'Faculty trained in research ethics is required.',
          });
        }

        if (!data?.phd_holders) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['phd_holders'],
            message: 'PHD holders is required.',
          });
        }

        if (!data?.avg_research_budget?.split('_')[1]) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['avg_research_budget'],
            message: 'Annual research budget is required.',
          });
        }
      }

      /*
        Validate avg_research_budget should be less than 999 millions
      */
      if (
        data?.avg_research_budget !== '' &&
        data.avg_research_budget?.split('_')[1] &&
        data.avg_research_budget?.split('_')[1]?.length > 9
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['avg_research_budget'],
          message:
            'Average research budget must not be greater than 999 millions',
        });
      }

      /*
          Validate student_research_project should be required
          if platform configuration set minimum_researcher_number &
          should be less than minimum_researcher_number
      */
      const min =
        typeof data.minimum_researcher_number === 'number'
          ? data.minimum_researcher_number
          : 0;

      if (min && min > 0 && !data?.non_student_research_project) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['non_student_research_project'],
          message: `Non student research projects is required.`,
        });
      }

      if (
        params?.type === 'register' &&
        min &&
        min > 0 &&
        (Array.isArray(data?.research_documents)
          ? isEmptyArray(data?.research_documents)
          : !(data?.research_documents as TFile)?.file)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['research_documents'],
          message: `Proof of research completed document is required.`,
        });
      }

      if (
        typeof data.non_student_research_project === 'number' &&
        data.non_student_research_project < min
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['non_student_research_project'],
          message: `A minimum number of ${min} research(s) are required in order to submit an ${data.dynamic_irc} registration.`,
        });
      }

      // Validate research_types is required
      if (data.has_engaged_in_research === 'true') {
        if (!data.research_types || data.research_types.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['research_types'],
            message: 'At least one research type must be selected.',
          });
        }
      }
    });

export type ircResearch = z.infer<ReturnType<typeof ircResearchSchema>>;

export const ircSubmissionSchema = z.object({
  submission_type: z.string(),
});
export type IrcSubmission = z.infer<typeof ircSubmissionSchema>;

export const addMemberSchema = z.object({
  // Not set when adding a member
  id: IDSchema.optional(),
  irc: z.union([z.number(), z.string()]),
  profile: z.union([z.number(), z.string()]),
  fullname: z.string().optional(),
  role: z.string(),
  appointment_date_start: z.union([z.date(), z.string()]).optional(),
  appointment_date_end: z.union([z.date(), z.string()]).optional(),
  appointment_letter: z.union([z.number(), z.string()]).optional(),
  duration_remaining: z.string().optional(),
  irc_name: z.string().optional(),
  is_active: z.boolean().optional(),
  pending_review: z.number().optional(),
  review_complete: z.number().optional(),
  average_review_time: z.number().optional(),
});

export type TAddMemberSchema = z.infer<typeof addMemberSchema>;

export type IRCMember<TIRC = ID> = Omit<
  TAddMemberSchema,
  'profile' | 'appointment_letter' | 'irc'
> & {
  id: string | number;
  profile: TUser;
  status: string;
  reason?: string;
  cv_completeness: {
    is_complete: boolean;
    errors: string[];
    missing_certs: string[];
    acquired_certs: string[];
    details: {
      training_certificates: {
        is_valid: boolean;
        details: string;
      };
      publication: string;
    };
  };
  appointment_letter: TFile[];
  irc: TIRC;
  same_institution_affiliation: boolean;
  previous_role: [
    {
      appointment_date_start: string;
      appointment_date_end: string;
      role: string;
      appointment_letter: {
        title: string;
        file: string;
        id: string | number;
      };
    },
  ];
  future_role: [
    {
      id: ID;
      appointment_date_start: string;
      appointment_date_end: string;
      role: string;
      appointment_letter: {
        title: string;
        file: string;
        id: string | number;
      };
    },
  ];
  created_at: string | Date;
  validation: {
    is_valid: boolean;
    errors: string[];
  };
  is_active_admin: boolean;
};

export type IRCMemberShipValidationValue = {
  is_valid: boolean;
  description: string;
  tooltip: string;
  errors: string[];
};

export type IRCReadinessScore = {
  institutional_profile: {
    is_complete: boolean;
    errors: string[];
  };
  irc_details: {
    is_complete: boolean;
    errors: string[];
  };
  researcher_profile: {
    is_complete: boolean;
    errors: string[];
  };
  membership: {
    is_complete: boolean;
    errors: string[];
  };
  supporting_documents: {
    is_complete: boolean;
    errors: string[];
  };
  score: number;
};

export interface MembersRegistry {
  membername: string;
  affiliated_irc: string;
  duration_of_membership: string;
  roles_held: string;
  current_member: boolean;
  technical_expertise: string[];
  irc_memberships: {
    irc: string;
    role: string;
    is_current: boolean;
  }[];
}
