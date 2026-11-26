import { ROLES } from '@/constants/protocols';
import { Comment } from '@/interface/comment.interface';
import { TReviewerState } from '../reviewSummary/components/protocolReviewers/helpers/reviewerState';
import { TCommentStatus, TPersonRole } from './types';

export const REVIEWER_COMMENTS_PREFIX =
  'protocolReview.tabs.review.tabs.reviewerComments';

// The name the BE returns when the commenter is hidden from the viewer
export const MASKED_NAME = 'Anonymous';

export const ALL_COMMENTERS = 'all';
export const ALL_SECTIONS = 'all';

export const REVIEW_TAB_PARAM = 'reviewTab';
export const REVIEWER_COMMENTS_TAB = 'reviewer-comments';
export const COMMENTER_PARAM = 'commenter';
export const COMMENT_STATUS_PARAM = 'commentStatus';

export const COMMENTER_ROLE_ORDER: Comment['comment_by'][] = [
  ROLES.CHAIRMAN,
  ROLES.SECRETARY,
  ROLES.ASSISTANT_SECRETARY,
  ROLES.ADMIN,
  ROLES.REVIEWER,
  ROLES.SUBMITTER,
];

export const REVIEWER_RECORD_ROLES: TPersonRole[] = [
  ROLES.REVIEWER,
  ROLES.ASSISTANT_SECRETARY,
  ROLES.SECRETARY,
  ROLES.SITE_SECRETARY,
  ROLES.CHAIRMAN,
  ROLES.ADMIN,
];

export const PEOPLE_ROLE_ORDER: TPersonRole[] = [
  ROLES.CHAIRMAN,
  ROLES.SECRETARY,
  ROLES.ASSISTANT_SECRETARY,
  ROLES.SITE_SECRETARY,
  ROLES.ADMIN,
  ROLES.REVIEWER,
  ROLES.SUBMITTER,
];

export const PERSON_COLORS = [
  'blue',
  'grape',
  'teal',
  'orange',
  'pink',
  'indigo',
  'lime',
  'cyan',
  'red',
  'violet',
];

export const COMMENT_STATUSES: TCommentStatus[] = [
  'to_send',
  'internal',
  'resolved',
  'all',
];

export const REVIEWER_STATE_COLOR: Record<TReviewerState, string> = {
  invited: 'yellow',
  reviewing: 'blue',
  overdue: 'red',
  completed: 'green',
  declined: 'gray',
  removed: 'gray',
};
