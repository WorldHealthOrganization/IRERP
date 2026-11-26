import { ROLES } from '@/constants/protocols';
import { Comment } from '@/interface/comment.interface';
import { TReviewerState } from '../reviewSummary/components/protocolReviewers/helpers/reviewerState';

export type TPersonRole = Comment['comment_by'] | `${ROLES.SITE_SECRETARY}`;

export type TCommentStatus = 'all' | 'to_send' | 'internal' | 'resolved';

export interface ICommenter {
  key: string;
  label: string;
  role: Comment['comment_by'];
  count: number;
}

export interface IPerson {
  key: string;
  label: string;
  role: string;
  color: string;
  count: number;
  past?: TReviewerState;
}

export interface ICommentAuthor {
  label: string;
  role?: string;
  color: string;
}
