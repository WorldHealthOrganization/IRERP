import { TFieldSet } from '@components/Form';
import { t } from '@utils/translation';
import {
  handleInvalidUnionErrors,
  typeErrorMessages,
} from '@utils/validation.utils';
import { Location } from 'react-router-dom';
import { z } from 'zod';
import { ircSchemaOg } from './irc.validation';
import {
  fileUploadSchema,
  IDSchema,
  phoneNumberSchema,
} from './misc.validation';
import { validateRequired } from './utils.validation';

// const LEADING_TRAILING_SPACES = /^\s|\s$/;
const CONSECUTIVE_SPACES = /\s{2,}/;
const PASSWORD_PATTERNS = {
  lowercase: /[a-z]/,
  uppercase: /[A-Z]/,
  number: /[0-9]/,
  special: /[!@#$%^&*(),.?":{}|<>_+=\-[\]\\';/~`]/,
};

// Reusable name validation function
const createNameValidation = (fieldKey: string, isRequired = true) => {
  let baseValidation = z.string(
    isRequired
      ? typeErrorMessages({
          required: t(`register.form.validations.${fieldKey}`),
        })
      : undefined,
  );

  if (isRequired) {
    baseValidation = baseValidation.min(1, {
      message: t(`register.form.validations.${fieldKey}`),
    });
  }

  baseValidation = baseValidation.max(50, {
    message: t(
      `register.form.validations.Max${fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1)}`,
    ),
  });
  const validatedSchema = baseValidation
    .refine((val) => !CONSECUTIVE_SPACES.test(val), {
      message: t('register.form.validations.noConsecutiveSpaces'),
    })
    .refine((val) => !val || /^[A-Za-z]+(?: [A-Za-z]+)*$/.test(val.trim()), {
      message: t('register.form.validations.charCheck'),
    })
    .refine((val) => val.length > 0, {
      message: t(`register.form.validations.${fieldKey}`),
    });

  if (!isRequired) {
    return validatedSchema.optional().or(z.literal(''));
  }

  return validatedSchema;
};

// Password validation function
const passwordValidation = () =>
  z
    .string(
      typeErrorMessages({
        required: t('register.form.validations.passwordRequired'),
      }),
    )
    .min(8, {
      message: t('register.form.validations.passwordMinLength'),
    })
    .max(20, {
      message: t('register.form.validations.passwordMaxLength'),
    })
    .refine((val) => !/\s/.test(val), {
      message: t('register.form.validations.passwordNoSpaces'),
    })
    .superRefine((data, ctx) => {
      const requirements = [
        { pattern: PASSWORD_PATTERNS.lowercase, key: 'lowercase' },
        { pattern: PASSWORD_PATTERNS.uppercase, key: 'uppercase' },
        { pattern: PASSWORD_PATTERNS.number, key: 'number' },
        { pattern: PASSWORD_PATTERNS.special, key: 'special' },
      ];

      const failed = requirements.filter(({ pattern }) => !pattern.test(data));

      if (failed.length === 1) {
        // Show individual message
        const { key } = failed[0];
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [], // or ['password'] if it's inside an object schema
          message: t(
            `register.form.validations.password${key.charAt(0).toUpperCase() + key.slice(1)}`,
          ),
        });
      } else if (failed.length > 1) {
        // Show generic message
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [],
          message: t('register.form.validations.password'),
        });
      }
    });

export const ROLES = [__ROLES__, __IRC_ROLES__]
  .flat()
  .map((role) => role.value);

export type RoleType = (typeof ROLES)[number];

export const userSchema = z.object({
  id: z.string().optional(),
  has_already_created_irc: z.boolean().optional(),
  email: z.string().email(),
  is_superuser: z.boolean().optional(),
  is_account_user: z.boolean().optional(),
  has_bank_details: z.boolean().optional(),
  can_view_bank_details: z.boolean().optional(),
  has_review_payments: z.boolean().optional(),
  account_ircs: z
    .array(z.object({ id: z.number(), name: z.string() }))
    .optional(),
  active_role: z.string().optional(),
  phone_number: z.string().optional(),
  date_of_birth: z.string(),
  date_joined: z.string(),
  last_login: z.string(),
  is_email_verified: z.boolean(),
  image: z.string().optional(),
  password: z.string().min(8).max(16).optional(),
  first_name: z.string(),
  middle_name: z.string().optional(),
  last_name: z.string(),
  gender: z.enum(['other', 'male', 'female']),
  nationality: z.string().optional(),
  nationality_country: z.string().optional(),
  highest_education_degree: z.string().optional(),
  will_external_reviewer: z.boolean().optional(),
  reasearch_ethics_training: z.string().optional(),
  orcid: z.string().optional(),
  regd_no: z.string().optional(),
  file_cv: z.string().optional(),
  irc_count: z.object({
    count: z.number().optional(),
    details: z.array(
      z.object({
        id: z.number().optional(),
        name: z.string().optional(),
        role: z.string().optional(),
        status: z.string().optional(),
      }),
    ),
  }),
  can_delete_profile: z.boolean().optional(),
  error: z.string().optional(),
  government_id: z
    .array(
      z.object({
        id: z.number(),
        title: z.string(),
        file: z.string(),
      }),
    )
    .optional(),
  file_signature: z.string().optional(),
  my_irc: ircSchemaOg.optional(),
  address: z
    .object({
      permanent: z.object({
        country: z.string().optional(),
        state: z.string().optional(),
        street_address: z.string().optional(),
        address_type: z.string().optional(),
        house_number: z.string().optional(),
        city: z.string().optional(),
        profile: z.number(),
      }),
      temporary: z.object({
        state: z.string().optional(),
        address_type: z.string().optional(),
        country: z.string().optional(),
        street_address: z.string().optional(),
        house_number: z.string().optional(),
        city: z.string().optional(),
        profile: z.number(),
      }),
    })
    .optional(),

  is_affiliated_with_institution: z.boolean().optional(),
  institutions: z.array(
    z.object({
      id: z.number(),
      institution_name: z.string(),
      institution_acronyms: z.string().nullable().optional(),
      institution_country: z.string(),
      institution_state: z.string(),
      institution_city: z.string(),
      institution_street: z.string(),
      institution_house_no: z.string().optional(),
      institution_status: z.string(),
      working_status: z.string(),
      department: z.string(),
      degree: z.string(),
      degree_name: z.string(),
      designation: z.string(),
      profile: z.number(),
      institution: z.number(),
    }),
  ),

  educations: z.array(
    z.object({
      id: z.number(),
      country: z.string().optional(),
      state: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      files: z.array(
        z.object({
          id: z.number(),
          file: z.string(),
          title: z.string(),
        }),
      ),
      institution: z.string(),
      highest_degree: z.string(),
      program_name: z.string(),
      completion_year: z.number(),
      degree: z.string().nullable().optional(),
      profile: z.number(),
    }),
  ),
  technical_expertise: z
    .array(
      z.object({
        id: z.number(),
        name: z.string(),
      }),
    )
    .optional(),
  technical_expertise_other: z.string().optional().nullable(),
  training_certificates: z.array(
    z.object({
      id: z.number(),
      label: z.string(),
      profile: z.number(),
      training_certificate: z.number(),
      files: z.array(
        z.object({
          id: z.number(),
          file: z.string(),
          title: z.string(),
        }),
      ),
    }),
  ),

  languages: z.array(
    z.object({
      id: z.number(),
      language: z.string(),
      proficiency: z.string(),
      profile: z.number(),
    }),
  ),

  publications: z.string().optional(),

  extra_fields: z
    .array(z.object({ key: z.string(), value: z.string() }))
    .optional(),

  user: z
    .object({
      email: z.string().email().optional(),
      active_role: z.string().optional(),
      id: z.string().optional(),
    })
    .optional(),

  is_affiliated: z.string().optional(),
  training_and_certificates: z.string().optional(),
  research_ethics_training: z.string().optional(),
  clinical_practice_training: z.string().optional(),
  qualitative_research_training: z.string().optional(),
  quantitative_research_training: z.string().optional(),
  laboratory_practice_training: z.string().optional(),
  is_active: z.boolean().optional(),
  previous_experience: z.string().optional(),
  fullname: z.string().optional(),
});

export const userFormSchema = z.object({
  // Step 1
  first_name: z.string().min(1, { message: t('user.validations.firstName') }),
  middle_name: z.string().optional(),
  last_name: z.string().min(1, { message: t('user.validations.lastName') }),
  gender: z.string().min(1, { message: t('user.validations.gender') }),
  date_of_birth: z.string({ message: t('user.validations.dateOfBirth') }),
  phone_number: z.string().refine(
    (data) => {
      if (data.split('-')[1]) {
        return data.split('-')[1].length > 9;
      }
      return false;
    },
    { message: t('user.validations.phoneNumberInvalid') },
  ),
  image: z.string().optional(),
  nationality: z
    .string()
    .min(1, { message: t('user.validations.nationality') }),
  addresses: z
    .array(
      z.object({
        country: z.string().min(1, {
          message: t('user.validations.country'),
        }),
        state: z.string().min(1, {
          message: t('user.validations.state'),
        }),
        city: z.string().min(1, {
          message: t('user.validations.city'),
        }),
        address_type: z.string().min(1),
        street_address: z.string().optional(),
        same_address: z.boolean().optional(),
      }),
    )
    .length(2),
  email: z
    .string()
    .email({ message: t('user.validations.emailInvalid') })
    .min(1, { message: t('user.validations.email') }),
  password: z
    .string()
    .min(8, { message: t('user.validations.password') })
    .max(16, { message: t('user.validations.password') })
    .superRefine((data, ctx) => {
      // Check for alphanumeric characters
      if (!/^(?=.*[a-zA-Z])(?=.*[0-9])/.test(data)) {
        return ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('user.validations.password'),
        });
      }

      // Check for at least one special character
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(data)) {
        return ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('user.validations.password'),
        });
      }

      // Check for at least one capital letter
      if (!/[A-Z]/.test(data)) {
        return ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('user.validations.password'),
        });
      }
    }),
  confirm_password: z
    .string()
    .min(8, { message: t('user.validations.password') })
    .max(16, { message: t('user.validations.password') })
    .superRefine((data, ctx) => {
      // Check for alphanumeric characters
      if (!/^(?=.*[a-zA-Z])(?=.*[0-9])/.test(data)) {
        return ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('user.validations.password'),
        });
      }

      // Check for at least one special character
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(data)) {
        return ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('user.validations.password'),
        });
      }

      // Check for at least one capital letter
      if (!/[A-Z]/.test(data)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('user.validations.password'),
        });
      }
    }),
  // Step 2
  no_of_institutions: z.number().optional(),
  institutes: z.array(
    z.object({
      institute: z.string().min(1, {
        message: t('user.validations.institute'),
      }),
      working_status: z.string().min(1, {
        message: t('user.validations.currentStatus'),
      }),
      degree: z.string().optional(),
      designation: z.string().optional(),
      department: z.string().min(1, {
        message: t('user.validations.affiliatedDepartment'),
      }),

      country: z.string().optional(),
      state: z.string().optional(),
      city: z.string().optional(),
      name: z.string().optional(),
      street_address: z.string().optional(),
    }),
  ),
  // Step 3
  highest_education_degree: z
    .string({ message: t('user.validations.highestEducationDegree') })
    .min(1, {
      message: t('user.validations.highestEducationDegree'),
    }),
  technical_expertise: z
    .array(
      z
        .string({ message: t('user.validations.technicalExpertise') })
        .min(1, { message: t('user.validations.technicalExpertise') }),
      { message: t('user.validations.technicalExpertise') },
    )
    .min(1, { message: t('user.validations.technicalExpertise') }),
  training_and_certificates: z.string().optional(),
  research_ethics_training: z.string().optional(),
  clinical_practice_training: z.string().optional(),
  qualitative_research_training: z.string().optional(),
  quantitative_research_training: z.string().optional(),
  laboratory_practice_training: z.string().optional(),
  will_external_reviewer: z.string().min(1, {
    message: t('user.validations.willExternalReviewer'),
  }),
});

export const userRegistrationSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  middle_name: z.string().optional(),
  gender: z.string().min(1),
  date_of_birth: z.string().min(1),
  phone_number: z.string().min(1),
  nationality: z.string().min(1),
  image: z.string().optional(),

  addresses: z.array(
    z.object({
      address_type: z.string(),
      country: z.string().min(1),
      state: z.string().min(1),
      city: z.string().min(1),
      street_address: z.string().min(1),
      same_address: z.boolean().optional(),
    }),
  ),
  institutes: z.array(
    z.object({
      institute: z.string().min(1),
      working_status: z.string().min(1),
      degree: z.string().min(1),
      department: z.string().min(1),
      country: z.string(),
      state: z.string(),
      city: z.string(),
      name: z.string(),
      street_address: z.string(),
    }),
  ),
  email: z.string().email(),
  password: z.string().min(8),
  no_of_institutions: z.number().optional(),
  highest_education_degree: z.string().optional(),
  technical_expertise: z.array(z.string()).optional(),
  training_and_certificates: z.string().optional(),
  research_ethics_training: z.string().optional(),
  clinical_practice_training: z.string().optional(),
  qualitative_research_training: z.string().optional(),
  quantitative_research_training: z.string().optional(),
  good_laboratory_practice: z.string().optional(),
  will_external_reviewer: z.string().optional(),
  extra_fields: z.unknown(),
});

export type TUserFormState = {
  addresses: {
    temporary: {
      country: { id: string; name: string; [key: string]: unknown } | null;
      state: { id: string; name: string; [key: string]: unknown } | null;
      city: { id: string; name: string; [key: string]: unknown } | null;
    };
    permanent: {
      country: { id: string; name: string; [key: string]: unknown } | null;
      state: { id: string; name: string; [key: string]: unknown } | null;
      city: { id: string; name: string; [key: string]: unknown } | null;
    };
  };
  institutesAddresses: {
    country: { id: string; name: string; [key: string]: unknown } | null;
    state: { id: string; name: string; [key: string]: unknown } | null;
    city: { id: string; name: string; [key: string]: unknown } | null;
  }[];
};

export type TUserForm = z.infer<typeof userFormSchema>;

export type TUserRegistration = z.infer<typeof userRegistrationSchema>;

export type TUser = z.infer<typeof userSchema>;

export type TUserExtraFields = {
  id: string;
  fields: TFieldSet['fields'];
};

//? NEW DESIGN VALIDATIONS

const addressSchema = z.object({
  country: z.string().min(1, {
    message: t('user.validations.country'),
  }),
  state: z.string().min(1, {
    message: t('user.validations.state'),
  }),
  city: z.string().min(1, {
    message: t('user.validations.city'),
  }),
  address_type: z.string().min(1),
  street_address: z
    .string()
    .max(155, {
      message: t('user.validations.streetAddressMax'),
    })
    .optional()
    .nullable(),
  same_address: z.boolean().optional(),
});

export type AddressSchema = z.infer<typeof addressSchema>;

export const registerSchema = z
  .object({
    first_name: createNameValidation('firstName'),

    middle_name: createNameValidation('middleName', false),

    last_name: createNameValidation('lastName'),

    email: z
      .string(
        typeErrorMessages({
          required: t('register.form.validations.emailRequired'),
        }),
      )
      .min(1, {
        message: t('register.form.validations.emailRequired'),
      })
      .email({
        message: t('register.form.validations.emailInvalid'),
      })
      .max(254, {
        message: t('register.form.validations.emailMaxLength'),
      })
      .transform((val) => val.toLowerCase().trim()),

    password: passwordValidation(),

    confirm_password: z
      .string(
        typeErrorMessages({
          required: t('register.form.validations.confirmPasswordRequired'),
        }),
      )
      .min(1, {
        message: t('register.form.validations.confirmPasswordRequired'),
      }),
  })
  .superRefine((data, ctx) => {
    if (data.first_name === '') {
      ctx.addIssue({
        path: ['first_name'],
        code: z.ZodIssueCode.custom,
        message: t('register.form.validations.first_name'),
      });
    }
    if (data.password !== data.confirm_password) {
      ctx.addIssue({
        path: ['confirm_password'],
        code: z.ZodIssueCode.custom,
        message: t('register.form.validations.confirmPassword'),
      });
    }
  });

export type RegisterUser = z.infer<typeof registerSchema>;

const commonSchema = (location?: Location) =>
  z.object({
    first_name: z
      .string()
      .max(50, {
        message:
          'First name is too long. The maximum allowed length is 50 characters.',
      })
      .regex(/^[^\s]/, {
        message: 'First name cannot start with a space',
      })
      .refine(
        (val) => {
          if (location?.pathname.includes('complete-profile')) return true;
          return !!val && val.trim().length > 0;
        },
        {
          message: t('user.validations.firstName'),
        },
      )
      .optional()
      .nullable(),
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
      .regex(/^[^\s]/, {
        message: 'Last name cannot start with a space',
      })
      .refine(
        (val) => {
          if (location?.pathname.includes('complete-profile')) return true;
          return !!val && val.trim().length > 0;
        },
        {
          message: t('user.validations.lastName'),
        },
      )
      .optional()
      .nullable(),
    date_of_birth: z
      .string({
        message: t('user.validations.dateOfBirth'),
      })
      .nullable()
      .superRefine((value, ctx) => {
        if (value === null) {
          ctx.addIssue({
            code: 'custom',
            message: t('user.validations.dateOfBirth'),
          });
        }
      }),
    gender: z
      .enum(['male', 'female', 'other'])
      .or(z.literal(''))
      .refine((v) => v !== '', {
        message: t('user.validations.gender'),
      }),
    phone_number: phoneNumberSchema,
    nationality: z
      .string()
      .min(1, { message: t('user.validations.nationality') }),
    government_id: z
      .union([z.array(fileUploadSchema), fileUploadSchema, IDSchema], {
        error: handleInvalidUnionErrors({
          messages: {
            invalidUnionMessage: 'Please select a valid government ID format',
            invalidTypeMessage: 'Invalid government ID type',
          },
        }),
      })
      .optional()
      .nullable(),
    image: z.string().optional(),
    file_signature: z
      .union([z.array(fileUploadSchema), fileUploadSchema, IDSchema], {
        error: handleInvalidUnionErrors({
          messages: {
            invalidUnionMessage: 'Please select a valid signature format',
            invalidTypeMessage: 'Invalid signature type',
          },
        }),
      })
      .optional()
      .nullable(),
  });

// Refactored `personalInformationSchema` using common schema
export const personalInformationSchema = ({
  location,
}: {
  location?: Location;
}) =>
  z.discriminatedUnion('is_different_address', [
    z
      .object({
        is_different_address: z.literal(true),
        temporary_address: addressSchema,
        permanent_address: addressSchema.optional(),
      })
      .merge(commonSchema(location)), // Merging common fields with unique ones for the first object

    z
      .object({
        is_different_address: z.literal(false),
        temporary_address: addressSchema,
        permanent_address: z.record(z.string(), z.string()).optional(), // Adjust this as per your use case
      })
      .merge(commonSchema(location)), // Merging common fields with unique ones for the second object
  ]);

export type PersonalInformation = z.infer<
  ReturnType<typeof personalInformationSchema>
>;

export const professionalInformationSchema = z.object({
  is_affiliated_with_institution: z.string(),
  previous_experience: z.string().optional(),
  institutions: z
    .array(
      z.object({
        institution: z
          .union(
            [
              z
                .string({
                  message: t('user.validations.institute'),
                })
                .min(1, {
                  message: t('user.validations.institute'),
                }),
              z
                .number({
                  message: t('user.validations.institute'),
                })
                .min(1, {
                  message: t('user.validations.institute'),
                }),
            ],
            {
              message: t('user.validations.institute'),
            },
          )
          .nullable()
          .superRefine((value, ctx) => {
            if (value === null || value === undefined || value === '') {
              ctx.addIssue({
                code: 'custom',
                message: t('user.validations.institute'),
              });
            }
          }),
        working_status: z.string().min(1, {
          message: t('user.validations.currentStatus'),
        }),
        designation: z
          .string()
          .max(155, {
            message:
              'Designation is too long. The maximum allowed length is 155 characters.',
          })
          .optional()
          .nullable(),
        degree: z.string().optional().nullable(),
        current_status: z
          .string()
          .max(50, {
            message: 'Current Status should not exceed 50 characters',
          })
          .optional()
          .nullable(),
        department: z
          .string()
          .max(150, {
            message: 'Department Affiliation should not exceed 150 characters',
          })
          .refine((val) => val.trim().length > 0, {
            message: t('user.validations.affiliatedDepartment'),
          }),

        institution_name: z.string().optional(),
        country: z.string().optional(),
        state: z.string().optional(),
        city: z.string().optional(),
        is_affiliated: z.boolean().optional(),
      }),
    )
    .superRefine((data, ctx) => {
      data.forEach((institute, index) => {
        if (Number.isNaN(Number(institute.institution))) {
          // validateRequired(
          //   institute.institution_name,
          //   [index, 'institution_name'],
          //   t('user.validations.institutionName'),
          //   ctx,
          // );
          validateRequired(
            institute.country,
            [index, 'country'],
            t('user.validations.country'),
            ctx,
          );
          validateRequired(
            institute.state,
            [index, 'state'],
            t('user.validations.state'),
            ctx,
          );
          validateRequired(
            institute.city,
            [index, 'city'],
            t('user.validations.city'),
            ctx,
          );
        }

        if (institute.working_status === 'faculty') {
          validateRequired(
            (institute.designation as string).trim(),
            [index, 'designation'],
            t('user.validations.designation'),
            ctx,
          );
        }

        if (institute.working_status === 'student') {
          validateRequired(
            institute.degree as string,
            [index, 'degree'],
            t('user.validations.degree'),
            ctx,
          );
        }

        // if (institute.working_status === 'other') {
        //   validateRequired(
        //     institute.current_status,
        //     [index, 'current_status'],
        //     t('user.validations.current_status'),
        //     ctx,
        //   );
        // }
      });
    }),
});

export type ProfessionalInformation = z.infer<
  typeof professionalInformationSchema
>;

export const ircResearchSchema = z.object({
  institution_engage: z.string().optional(),
  research_activity: z.boolean().optional(),
});
export type ircResearch = z.infer<typeof ircResearchSchema>;

export const orcidSchema = z.string().superRefine((val, ctx) => {
  const trimmed = val.trim();
  if (trimmed === '') return;

  const ORCID_URL_PREFIX = 'https://orcid.org/';
  const ORCID_ID_REGEX = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;

  if (!trimmed.startsWith(ORCID_URL_PREFIX)) {
    ctx.addIssue({
      code: 'custom',
      message: 'ORCID must start with "https://orcid.org/"',
    });
    return;
  }

  const orcidIdPart = trimmed.slice(ORCID_URL_PREFIX.length);
  if (!ORCID_ID_REGEX.test(orcidIdPart)) {
    ctx.addIssue({
      code: 'custom',
      message:
        'Invalid ORCID format (expected: https://orcid.org/xxxx-xxxx-xxxx-xxxx , where x is a number 0-9)',
    });
    return;
  }
});

export const educationAndExpertiseSchema = z.object({
  educational_institutions: z.array(
    z.object({
      institution: z
        .string({
          message: t('user.validations.institute'),
        })
        .trim()
        .min(1, {
          message: t('user.validations.institute'),
        })
        .max(155, {
          message: t('user.validations.instituteMax'),
        }),
      highest_degree: z
        .string({
          message: t('user.validations.highestEducationDegree'),
        })
        .min(1, {
          message: t('user.validations.highestEducationDegree'),
        }),

      program_name: z
        .string()
        .max(150, {
          message:
            'Program name too long. The maximum allowed length is 150 characters.',
        })
        .optional()
        .nullable(),
      country: z
        .string()
        .min(1, {
          message: t('user.validations.country'),
        })
        .optional(),
      files: z
        .union(
          [z.array(fileUploadSchema), fileUploadSchema, z.array(z.number())],
          {
            error: handleInvalidUnionErrors({
              messages: {
                invalidUnionMessage:
                  'Please select a valid proof of completion format',
                invalidTypeMessage: 'Invalid proof of completion type',
              },
            }),
          },
        )
        .nullable(),
    }),
  ),
  trainings: z.array(
    z.object({
      training_certificate: z
        .string({
          message: t('user.validations.typeOfTrainingsAndCertificate'),
        })
        .min(1, {
          message: t('user.validations.typeOfTrainingsAndCertificate'),
        }),
      files: z
        .union([z.array(fileUploadSchema), fileUploadSchema, IDSchema], {
          error: handleInvalidUnionErrors({
            messages: {
              invalidUnionMessage:
                'Please select a valid Training Certificates format',
              invalidTypeMessage: 'Invalid Training Certificates type',
            },
          }),
        })
        .optional()
        .nullable(),
    }),
  ),
  languages: z.array(
    z.object({
      language: z
        .string()
        .trim()
        .min(1, {
          message: 'Enter Language',
        })
        .max(50, {
          message:
            'Language is too long. The maximum allowed length is 50 characters.',
        }),
      proficiency: z
        .string()
        .nullable()
        .refine((val) => val !== null && val.trim() !== '', {
          message: 'Select Proficiency',
        }),
    }),
  ),
  publications: z.string().optional(),
  orcid: orcidSchema.optional(),
  will_external_reviewer: z.boolean().optional(),
  technical_expertise: z
    .array(
      z.string().min(1, { message: t('user.validations.technicalExpertise') }),
    )
    .min(1, { message: 'At least one expertise required' }),
  technical_expertise_other: z.string().optional().nullable(),
});

export type EducationAndExpertise = z.infer<typeof educationAndExpertiseSchema>;

export const BANK_ACCOUNT_TYPES = ['savings', 'current', 'other'] as const;

const requiredText = (key: string) =>
  z
    .string()
    .trim()
    .min(1, { message: t(`user.validations.${key}`) });

export const bankDetailsSchema = z.discriminatedUnion('add_bank_details', [
  z.object({
    add_bank_details: z.literal(true),
    account_holder_name: requiredText('accountHolderName'),
    bank_name: requiredText('bankName'),
    branch_name: requiredText('branchName'),
    account_number: requiredText('accountNumber')
      .regex(/^\d*$/, { message: t('user.validations.accountNumberInvalid') })
      .max(30, { message: t('user.validations.accountNumberTooLong') }),
    account_type: z.enum(BANK_ACCOUNT_TYPES, {
      message: t('user.validations.accountType'),
    }),
    pan_number: requiredText('panNumber').regex(/^(\d{9})?$/, {
      message: t('user.validations.panNumberInvalid'),
    }),
  }),
  z.object({ add_bank_details: z.literal(false) }).passthrough(),
]);

export type BankDetails = {
  add_bank_details: boolean;
  account_holder_name: string;
  bank_name: string;
  branch_name: string;
  account_number: string;
  account_type: (typeof BANK_ACCOUNT_TYPES)[number] | '';
  pan_number: string;
};
