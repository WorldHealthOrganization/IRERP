import { IDSchema } from '@/validations/misc.validation';
import z from 'zod';
import { IGrandProtocol } from './protocol.interface';

export interface Comment {
  id: ID;
  created_by_fullname: string;
  field_name: string;
  tab: string;
  comment_text: string;
  comment_by:
    | 'reviewer'
    | 'secretary'
    | 'submitter'
    | 'assistant_secretary'
    | 'chairman'
    | 'admin';
  decision: 'appropriate' | 'not_appropriate' | 'not_applicable' | null;
  visible_to_submitter: boolean;
  submission_date?: string;
  submission?: ID;
  replies?: Comment[];
  protocol: ID;
  is_actionable: boolean;
  is_resolved: boolean;
  created_at: string;
  created_by_image?: string;
  thread?: ID;
  can_edit: boolean;
  reviewer?: ID | null;
}

export const commentSchema = z
  .object({
    field_name: z.string().min(1, 'Field name is required'),
    tab: z.string().min(1, 'Tab is required'),
    comment_text: z.string(),
    // comment_by: z.enum([
    //   'reviewer',
    //   'secretary',
    //   'submitter',
    //   'assistant_secretary',
    // ]),
    thread: IDSchema.optional(),
    // Only the secretary and assistant secretary can set these; the default is to
    // send the comment to the researcher (flagged and visible).
    is_actionable: z.boolean().optional(),
    visible_to_submitter: z.boolean().optional(),
    decision: z
      .enum(['appropriate', 'not_appropriate', 'not_applicable'])
      .nullable(),
    protocol: IDSchema,
  })
  .superRefine((data, ctx) => {
    if (
      data.decision !== 'appropriate' &&
      data.comment_text.trim().length === 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Comment is required',
        path: ['comment_text'],
      });
    }
  });

export type CommentFormType = z.infer<typeof commentSchema>;

type PageFields =
  | keyof IGrandProtocol['about']
  | keyof IGrandProtocol['research_team']
  | keyof IGrandProtocol['methodology']
  | keyof IGrandProtocol['ethics']
  | keyof IGrandProtocol['implementation_plan']
  | keyof IGrandProtocol['sponsorship_budget']
  | keyof IGrandProtocol['supporting_documents']
  | keyof IGrandProtocol['payment']
  | keyof IGrandProtocol['routing'];

export type CommentsCount = {
  [K in PageFields]?: number;
};

export type CommentsEnabled = {
  [K in PageFields]?: boolean;
};

export type CommentsFlagged = {
  [
    K in keyof Pick<
      IGrandProtocol,
      | 'about'
      | 'research_team'
      | 'methodology'
      | 'ethics'
      | 'implementation_plan'
      | 'sponsorship_budget'
      | 'supporting_documents'
      | 'payment'
      | 'routing'
    >
  ]?: {
    [P in keyof IGrandProtocol[K]]?: boolean;
  };
};

export type PageCommentsFlagged = {
  [K in PageFields]?: boolean;
};
