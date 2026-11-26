import { t } from '@utils/translation';
import { z } from 'zod';
import { typeErrorMessages } from '@utils/validation.utils';

const protocolFields = {
  required_national_pi: z.boolean().optional(),
  required_national_supervisor_for_student_research: z.boolean().optional(),
  protocol_payment_required: z.boolean().optional(),
  protocol_budget_threshold: z.preprocess(
    (val) => (val === '' ? null : val),
    z.number().optional().nullable(),
  ),
  review_deadline_days: z
    .number(
      typeErrorMessages({
        required: t('Deadline is required'),
        invalid: t('This field cannot be left empty..'),
      }),
    )
    .refine((value) => value >= 1 && value <= 99, {
      message: t('Deadline must be between 1 and 99 days.'),
    })
    .optional(),
  auto_route_interventional_to_national: z.boolean().optional(),
  auto_route_multisite_to_national: z.boolean().optional(),
  auto_route_budget_threshold_to_national: z.boolean().optional(),
  auto_route_non_national_pi_sponsor_to_national: z.boolean().optional(),
  auto_route_interventional_to_interventional_ircs: z.boolean().optional(),
};

// Reviewer payment is configured per IRC by its admin (not here).
export const protocolSettingFormSchema = z.object(protocolFields);

export type TProtocolSettingFormSchema = z.infer<
  typeof protocolSettingFormSchema
>;

export const platformConfigurationSchema = z
  .object({
    field_value: z.union([z.array(z.string()), z.string()]).optional(),
    field_key: z.string().optional(),
    logo_first: z.string().optional(),

    logo_second: z.string().optional(),
    portal_name: z
      .string()
      .min(1, { message: t('platformValidation.portalRequired') })
      .max(30, { message: t('platformValidation.portalMax') })
      .optional(),

    platform_title: z
      .string()
      .min(1, { message: t('platformValidation.platfromRequired') })
      .max(50, { message: t('platformValidation.platfromMax') })
      .optional(),
    platform_description: z
      .string()
      .min(1, { message: t('platformValidation.descriptionRequired') })
      .optional(),
    erc_name: z
      .string()
      .min(1, { message: t('platformValidation.ercRequired') })
      .max(20, { message: t('platformValidation.ercMax') })
      .optional(),
    nhrc_name: z
      .string(
        typeErrorMessages({ required: t('platformValidation.nhrcRequired') }),
      )
      .max(50, { message: t('platformValidation.nhrcMax') })
      .optional(),
    name_of_national_organization_governing_erc: z
      .string()
      .max(20, { message: t('platformValidation.nationalMax') })
      .optional()
      .nullable(),
    does_the_country_have_a_national_organization_committee: z
      .string()
      .optional(),
    support_email: z
      .string()
      .email({ message: t('platformValidation.supportEmail') })
      .optional(),

    support_phone: z.string().optional(),
    renew_duration: z.string().nullable().optional(),
    required_otp_login: z.boolean().optional(),
    contact_email: z.string().email().optional(),
    contact_phone: z.string().optional(),
    is_standard_appointment_date: z.boolean().optional(),
    renewal_warning_duration: z.string().nullable().optional(),
    standard_appointment_duration: z.string().nullable().optional(),
    contact_address: z.string().optional(),
    system_country: z.string().optional().nullable(),
    local_currency: z.string().optional(),

    // notification
    notification_sender_email: z
      .string()
      .email({ message: 'Notification Email is invalid' })
      .refine((val) => val.trim() !== '', { message: 'Email is required' })
      .optional(),

    // irc approval
    irc_min_member: z.preprocess((val) => {
      // Convert empty string to undefined
      if (val === '') return undefined;

      // Convert string to number if needed
      if (typeof val === 'string') {
        const num = parseInt(val);
        return isNaN(num) ? undefined : num;
      }

      return val;
    }, z.number().optional()),
    irc_max_member: z.preprocess((val) => {
      if (val === '') return undefined;

      if (typeof val === 'string') {
        const num = parseInt(val);
        return isNaN(num) ? undefined : num;
      }

      return val;
    }, z.number().optional().nullable()),
    irc_require_non_affiliated_members: z.boolean().optional(),
    irc_require_non_affiliated_members_number: z.preprocess((val) => {
      if (val === '') return undefined;

      if (typeof val === 'string') {
        const num = parseInt(val);
        return isNaN(num) ? undefined : num;
      }

      return val;
    }, z.number().optional()),
    irc_gender_diversity: z.boolean().optional(),
    irc_min_male: z.preprocess((val) => {
      if (val === '') return undefined;

      if (typeof val === 'string') {
        const num = parseInt(val);
        return isNaN(num) ? undefined : num;
      }

      return val;
    }, z.number().optional()),
    irc_min_female: z.preprocess((val) => {
      if (val === '') return undefined;

      if (typeof val === 'string') {
        const num = parseInt(val);
        return isNaN(num) ? undefined : num;
      }

      return val;
    }, z.number().optional()),
    irc_require_odd_numbers: z.boolean().optional(),

    restrict_irc_participation: z.boolean().optional(),
    irc_max_member_can_join: z.preprocess((val) => {
      if (val === '') return undefined;

      if (typeof val === 'string') {
        const num = parseInt(val);
        return isNaN(num) ? undefined : num;
      }

      return val;
    }, z.number().optional()),
    irc_max_admin_can_join: z.preprocess(
      (val) => (val === '' ? undefined : val),
      z.number().optional(),
    ),
    irc_max_chair_can_join: z.preprocess(
      (val) => (val === '' ? undefined : val),
      z.number().optional(),
    ),
    irc_max_secretary_can_join: z.preprocess(
      (val) => (val === '' ? undefined : val),
      z.number().optional(),
    ),
    irc_require_payment_proof: z.boolean().optional(),
    irc_require_physical_visit: z.boolean().optional(),
    payment_for_physical_visit: z.boolean().optional(),
    admin_training_requirements: z
      .array(z.string().nullable().optional())
      .optional(),
    chair_training_requirements: z
      .array(z.string().nullable().optional())
      .optional(),
    secretary_training_requirements: z
      .array(z.string().nullable().optional())
      .optional(),
    member_training_requirements: z
      .array(z.string().nullable().optional())
      .optional(),
    min_research_required: z.preprocess((val) => {
      if (val === '') return undefined;

      if (typeof val === 'string') {
        const num = parseInt(val);
        return isNaN(num) ? undefined : num;
      }

      return val;
    }, z.number().optional()),
    is_min_research: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const isEmpty = (val?: string | null | number) =>
      val === null ||
      val === undefined ||
      (typeof val === 'string' && val.trim() === '');

    const isInvalidNumber = (val: number) => val < 1;

    const checkRequiredString = (
      field: keyof typeof data,
      messageKey: string,
    ) => {
      const value = data[field];
      if (typeof value === 'string' && isEmpty(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t(messageKey),
          path: [field],
        });
      }

      if (typeof value === 'string' && /\d/.test(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('platformValidation.noNumbersAllowed'),
          path: [field],
        });
      }
    };

    // Required string validations
    checkRequiredString('portal_name', 'platformValidation.portalRequired');
    checkRequiredString('platform_title', 'platformValidation.platformTitle');
    checkRequiredString('erc_name', 'platformValidation.ercRequired');
    checkRequiredString(
      'support_email',
      'platformValidation.supportEmailRequried',
    );
    checkRequiredString('nhrc_name', 'platformValidation.nationalOrganiztion');

    if (data.platform_description) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(
        data.platform_description ?? '',
        'text/html',
      );

      // Get the *visible* text (ignores tags like <p>, <strong>, etc.)
      const visibleText = doc.body.textContent || '';
      if (visibleText.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('platformValidation.platfromDescritpion'),
          path: ['platform_description'],
        });
      }
    }

    if (
      data.does_the_country_have_a_national_organization_committee === 'true'
    ) {
      const name = data.name_of_national_organization_governing_erc?.trim();

      if (!name) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('platformValidation.nationalOrganiztion'),
          path: ['name_of_national_organization_governing_erc'],
        });
      } else if (name.length < 1 || name.length >= 20) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('platformValidation.nationalMax'),
          path: ['name_of_national_organization_governing_erc'],
        });
      }
    }

    if (
      (data.renew_duration && !data.renew_duration.trim()) ||
      data.renew_duration === null
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t('platformValidation.renewDurationRequire'),
        path: ['renew_duration'],
      });
    }

    if (data.renew_duration !== 'lifetime') {
      if (
        (data.renewal_warning_duration &&
          !data.renewal_warning_duration.trim()) ||
        data.renewal_warning_duration === null ||
        data.renewal_warning_duration === ''
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('platformValidation.notifyBeforeRenew'),
          path: ['renewal_warning_duration'],
        });
      }
    }

    if (data.is_standard_appointment_date) {
      if (
        (data.standard_appointment_duration &&
          !data.standard_appointment_duration.trim()) ||
        data.standard_appointment_duration === null ||
        data.standard_appointment_duration === '0'
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('platformValidation.standardAppointmentDuration'),
          path: ['standard_appointment_duration'],
        });
      }
    }
    if (!data.irc_min_member) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'Please enter the minimum number of members required for the IRC.',
        path: ['irc_min_member'],
      });
    }

    if (
      !!data.irc_min_member &&
      (data.irc_min_member < 7 || data.irc_min_member > 50)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'The minimum member requirement must be between 7 and 50.',
        path: ['irc_min_member'],
      });
    }

    if (
      !!data.irc_max_member &&
      !!data.irc_min_member &&
      data.irc_min_member > data.irc_max_member
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'The minimum member requirement must be less than the maximum member requirement.',
        path: ['irc_min_member'],
      });
    }

    if (!data.irc_max_member) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'Please enter the maximum number of members required for the IRC.',
        path: ['irc_max_member'],
      });
    }

    if (
      !!data.irc_max_member &&
      (data.irc_max_member < 7 || data.irc_max_member > 50)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'The maximum member requirement must be between 7 and 50.',
        path: ['irc_max_member'],
      });
    }

    // irc_gender_diversity validation
    if (data.irc_gender_diversity) {
      const isEmpty = (value: unknown) =>
        value === null || value === undefined || value === '';

      if (isEmpty(data.irc_min_male) && isEmpty(data.irc_min_female)) {
        const message = t('platformValidation.maleFemaleIsRequired');
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message,
          path: ['irc_min_male'],
        });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message,
          path: ['irc_min_female'],
        });
      } else {
        if (isEmpty(data.irc_min_male) || data.irc_min_male < 1) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('platformValidation.minMale'),
            path: ['irc_min_male'],
          });
        }
        if (
          data.irc_min_male &&
          data.irc_max_member &&
          data.irc_min_male > data?.irc_max_member
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `The value must not exceed the minimum number of members.`,
            path: ['irc_min_male'],
          });
        }
        if (
          data.irc_min_female &&
          data.irc_max_member &&
          data.irc_min_female > data?.irc_max_member
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `The value must not exceed the maximum number of members.`,
            path: ['irc_min_female'],
          });
        }
        if (isEmpty(data.irc_min_female) || data.irc_min_female < 1) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('platformValidation.minFemale'),
            path: ['irc_min_female'],
          });
        }
      }
    }

    if (data.irc_max_member_can_join !== undefined) {
      if (
        data.irc_max_member_can_join == null ||
        data.irc_max_member_can_join < 1 ||
        data.irc_max_member_can_join > 5
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('platformValidation.ircMaxMemberJoin'),
          path: ['irc_max_member_can_join'],
        });
      }
    }

    // irc_require_non_affiliated_members validation
    if (data.irc_require_non_affiliated_members) {
      const val = data.irc_require_non_affiliated_members_number;
      if (val == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('platformValidation.nonAffiliatedCount'),
          path: ['irc_require_non_affiliated_members_number'],
        });
      } else if (isInvalidNumber(val)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('platformValidation.nonAffiliatedCount'),
          path: ['irc_require_non_affiliated_members_number'],
        });
      }
    }

    // min_research_required + is_min_research
    if (data.is_min_research) {
      if (
        data.min_research_required == null ||
        data.min_research_required < 10 ||
        data.min_research_required > 100
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('platformValidation.minResearchRequired'),
          path: ['min_research_required'],
        });
      }
    }
  });

export type TPlatformConfiguration = z.infer<
  typeof platformConfigurationSchema
>;
