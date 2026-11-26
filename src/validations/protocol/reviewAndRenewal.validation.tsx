import { PROTOCOL_REVIEW_TYPES } from '@/constants/protocols';
import z from 'zod';
import { typeErrorMessages } from '@utils/validation.utils';
import { IDSchema } from '../misc.validation';

export const reviewAndRenewalSchema = z
  .object({
    review_type: z.nativeEnum(PROTOCOL_REVIEW_TYPES),
    review_justification: z
      .preprocess(
        (val) => (typeof val === 'number' ? String(val) : val),
        z.string().nullable(),
      )
      .refine((val) => val !== null && val.trim() !== '', {
        message: 'Justification selection for review is required',
      }),
    other_justification: z.string().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.review_justification === 'other' && !data.other_justification) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['other_justification'],
        message: 'Other justification is required',
      });
    }
  });

export type TReviewAndRenewal = z.infer<typeof reviewAndRenewalSchema>;

export const assignReviewerSchema = z.object({
  protocol: IDSchema.optional(),
  reviewer: IDSchema.optional(),
  reviewer_name: z.string().optional(),
  reviewer_email: z.string().optional(),
  reviewer_img: z.string().optional(),
  reviewer_role: z.enum(['reviewer', 'assistant_secretary']).optional(),
  assigned_date: z
    .date(
      typeErrorMessages({
        required: 'Assigned date is required',
        invalid: 'Assigned date must be a valid date',
      }),
    )
    .optional()
    .nullable(),

  deadline: z.union([
    z.date(
      typeErrorMessages({
        required: 'Deadline is required',
        invalid: 'Deadline must be a valid date',
      }),
    ),
    z.string().min(1, { message: 'Deadline is required' }),
  ]),

  assign_remarks: z.string().optional(),
  review_submitted_date: z.string().nullable().optional(),
  status: z.enum(['assigned', 'pending', 'completed']).optional(),
  reviewer_decision: z
    .enum(['approval', 'major_revision', 'minor_revision'])
    .optional(),
  reviewer_comment: z.string().optional(),
  allow_access_sponsor: z.boolean(),
  allow_access_research_team: z.boolean(),
});

export type TAssignReviewer = z.infer<typeof assignReviewerSchema>;

export const ReviewerSchema = z.object({
  id: IDSchema.optional(),
  fullname: z.string().optional(),
  image: z.string().optional(),
  email: z.string().optional(),
  pending_reviews: z.number().optional(),
  completed_reviews: z.number().optional(),
  last_assigned_date: z.union([z.string().datetime(), z.null()]),
  average_review_time: z.union([z.number().nonnegative(), z.null()]),
  technical_expertise: z.array(z.string()).optional(),
});

export interface TReviewerInstitution {
  institution_id?: ID;
  institution_name: string;
  // District of the institute (shown as "Institute, District")
  district?: string | null;
  designation?: string;
  department?: string;
}

// Inferred TypeScript type
export type TReviewer = z.infer<typeof ReviewerSchema> & {
  is_recommended: boolean;
  institutions?: TReviewerInstitution[];
};
