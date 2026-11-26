import i18n from '@libs/i18n';
import { isEmptyArray, isNotEmptyArray } from '@utils/array.utils';
import { handleInvalidUnionErrors } from '@utils/validation.utils';
import { Params } from 'react-router-dom';
import z from 'zod';
import { fileUploadSchema, IDSchema, TFile } from './misc.validation';

export const researchTypeSchema = () =>
  z
    .array(
      z.object({ id: IDSchema, name: z.string(), description: z.string() }),
    )
    .superRefine((value, ctx) => {
      if (!value || isEmptyArray(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['research_types'],
          message: 'At least one research type must be selected.',
        });
      }
    });

export const followupJuridictionScopeSchema = (isDepartment: boolean) =>
  z
    .string()
    .max(255, {
      message: i18n.t('irc.validations.juridiction_department_name_length'),
    })
    .refine(
      (val) => {
        return !/^\s/.test(val);
      },
      {
        message: 'Department name cannot start with a space',
      },
    )
    .optional()
    .nullable()
    .superRefine((val, ctx) => {
      if (isDepartment && !val) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Department name is required',
        });
      }
    });

export const engagedFacultyMemberSchema = z
  .union([
    z
      .number({
        message:
          'Faculty involved in research members must not be greater than 999',
      })
      .min(1, { message: 'Faculty involved in research members is required.' })
      .max(999, {
        message:
          'Faculty involved in research members must not be greater than 999',
      }),
    z
      .string()
      .min(1, { message: 'Faculty involved in research members is required.' }),
  ])
  .refine((val) => {
    const strVal = String(val);
    return !strVal.startsWith('0') || strVal === '0';
  }, 'Faculty involved in research members must not start with 0.')
  .refine(
    (val) => {
      if (!val) return true;
      return Number(val) > 999 ? false : true;
    },
    {
      message:
        'Faculty involved in research members must not be greater than 999',
    },
  );

export const ethicsTrainedMembersSchema = z
  .union([
    z
      .number({
        message:
          'Faculty trained in research ethics must not be greater than 999',
      })
      .min(1, {
        message: 'Faculty trained in research ethics is required.',
      })
      .max(999, {
        message:
          'Faculty trained in research ethics must not be greater than 999',
      }),
    z.string().min(1, {
      message: 'Faculty trained in research ethics is required.',
    }),
  ])
  .refine((val) => {
    const strVal = String(val);
    return !strVal.startsWith('0') || strVal === '0';
  }, 'Faculty trained in research ethics must not start with 0.')
  .refine(
    (val) => {
      if (!val) return true;
      return Number(val) > 999 ? false : true;
    },
    {
      message:
        'Faculty trained in research members must not be greater than 999',
    },
  );

export const studentResearchProjectSchema = (isTeachingFacility: boolean) =>
  z
    .union([
      z
        .number({
          message: 'Student research projects must not be greater than 999',
        })
        .max(999, {
          message: 'Student research projects must not be greater than 999',
        }),
      z.string().min(1, {
        message: 'Student research projects is required.',
      }),
    ])
    .refine(
      (val) => {
        if (!isTeachingFacility) return true;
        return !!val;
      },
      {
        message: 'Student research projects is required.',
      },
    )
    .refine((val) => {
      const strVal = String(val);
      return !strVal.startsWith('0') || strVal === '0';
    }, 'Student research projects must not start with 0.')
    .refine(
      (val) => {
        if (!val) return true;
        return Number(val) > 999 ? false : true;
      },
      {
        message: 'Student research projects must not be greater than 999',
      },
    );

export const nonStudentResearchProjectSchema = ({
  minimumResearcherNumber,
}: {
  minimumResearcherNumber?: number;
}) =>
  z
    .union([
      z
        .number({
          message: 'Non student research projects must not be greater than 999',
        })
        .max(100, {
          message: 'Non student research projects must not be greater than 100',
        }),
      z.string(),
    ])
    .optional()
    .nullable()
    .refine((val) => {
      if (!val) return true;
      const strVal = String(val);
      return !strVal.startsWith('0') || strVal === '0';
    }, 'Non student research projects must not start with 0.')
    .refine(
      (val) => {
        if (!val) return true;
        return 100 >= Number(val);
      },
      {
        message: `Non student research projects must not be greater than 100.`,
      },
    )
    .refine(
      (val) => {
        if (
          !minimumResearcherNumber
          // || !(typeof minimumResearcherNumber === 'number')
        )
          return true;

        return minimumResearcherNumber > 0 && !!val;
      },
      {
        message: `Non student research projects is required.`,
      },
    )
    .refine(
      (val) => {
        return Number(minimumResearcherNumber) <= Number(val);
      },
      {
        message: `Non student research projects must be greater than ${minimumResearcherNumber}.`,
      },
    );

export const followUpResearchDocumentSchema = ({
  minimumResearcherNumber,
}: {
  minimumResearcherNumber?: number;
}) =>
  z
    .union([fileUploadSchema, z.array(fileUploadSchema)], {
      error: handleInvalidUnionErrors({
        messages: {
          invalidUnionMessage: 'Please select a valid research document format',
          invalidTypeMessage: 'Invalid research document type',
        },
      }),
    })
    .optional()
    .refine(
      (val) => {
        if (
          !minimumResearcherNumber ||
          !(typeof minimumResearcherNumber === 'number')
        )
          return true;
        return minimumResearcherNumber && minimumResearcherNumber > 0
          ? isNotEmptyArray(val)
          : true;
      },
      {
        message: `Proof of research completed document is required.`,
      },
    );

export const phdHoldersSchema = z
  .union([
    z
      .number({
        message: 'PHD holders must not be greater than 999',
      })
      .min(1, { message: 'PHD holders is required.' })
      .max(999, {
        message: 'PHD holders must not be greater than 999',
      }),
    z.string().min(1, { message: 'PHD holders is required.' }),
  ])
  .refine((val) => {
    const strVal = String(val);
    return !strVal.startsWith('0') || strVal === '0';
  }, 'PHD holders must not start with 0.')
  .refine(
    (val) => {
      if (!val) return true;
      return Number(val) > 999 ? false : true;
    },
    {
      message: 'PHD holders must not be greater than 999',
    },
  );

export const ircRegistrationDocumentSchema = ({
  params,
  isOnboarding,
}: {
  params?: Params;
  isOnboarding?: boolean;
}) =>
  z
    .union([fileUploadSchema, z.array(fileUploadSchema)], {
      error: handleInvalidUnionErrors({
        messages: {
          invalidUnionMessage:
            'Please select a valid registration document format',
          invalidTypeMessage: 'Invalid registration document type',
        },
      }),
    })
    .refine(
      (val) => {
        return params?.type === 'edit' && isOnboarding
          ? Array.isArray(val)
            ? isNotEmptyArray(val)
            : (val as TFile)?.file
          : true;
      },
      {
        message: 'Registration document is required',
      },
    );

export const followUpAccreditingSchema = z.array(
  z.object({
    accrediting_agency: z.string().min(1, {
      message: 'Accrediting agency is required.',
    }),
    accrediting_year: z.string().min(1, {
      message: 'Accrediting year is required.',
    }),
  }),
);

export const accreditingAgencySchema = (isAccredited: boolean) =>
  z.string().refine(
    (val) => {
      return isAccredited ? val.trim() !== '' : true;
    },
    {
      message: 'Accrediting agency is required.',
    },
  );

export const accreditingYearSchema = (isAccredited: boolean) =>
  z.string().refine(
    (val) => {
      return isAccredited ? val.trim() !== '' : true;
    },
    {
      message: 'Accrediting year is required.',
    },
  );

export const followUpCommitmentletterSchema = z
  .union([z.array(fileUploadSchema), fileUploadSchema, z.array(z.number())], {
    error: handleInvalidUnionErrors({
      messages: {
        invalidUnionMessage: 'Please select a valid commitment letter format',
        invalidTypeMessage: 'Invalid commitment letter type',
      },
    }),
  })
  .refine(
    (val) => {
      return Array.isArray(val) ? isNotEmptyArray(val) : (val as TFile)?.file;
    },
    {
      message: 'Commitment letter is required',
    },
  );

export const followUpPaidAmountSchema = z
  .union([
    z
      .string()
      .max(9, { message: 'Paid amount must not be greater than 999 millions' })
      .refine(
        (val) => {
          if (!val) return true;
          return String(val.trim()).startsWith('0') ? false : true;
        },
        {
          message: 'Paid amount cannot start with 0',
        },
      )
      .optional()
      .nullable(),
    z
      .number()
      .max(999, { message: 'Paid amount must not be greater than 999' })
      .optional()
      .nullable(),
  ])
  .optional()
  .nullable();

export const followUpAnnualResearchBudgetSchema = z
  .string()
  .refine(
    (val) => {
      if (!val) return false;
      return !!val && !val?.trim().split('_')[1] ? false : true;
    },
    {
      message: 'Annual research budget is required',
    },
  )
  .superRefine((data, ctx) => {
    const totalCurrencyCharacter = data?.trim().split('_')[0].length + 1;
    const totalBudgetCharacter = data?.trim().split('_')[1].length;

    if (totalBudgetCharacter > 50 - totalCurrencyCharacter) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['avg_research_budget'],
        message: `Annual research budget must not be greater than ${50 - totalCurrencyCharacter} digits.`,
      });
    }
  });

export const followUpRoomNoSchema = z
  .string()
  .max(55, {
    message:
      'Room no. is too long. The maximum allowed length is 55 characters.',
  })
  .optional()
  .nullable();
