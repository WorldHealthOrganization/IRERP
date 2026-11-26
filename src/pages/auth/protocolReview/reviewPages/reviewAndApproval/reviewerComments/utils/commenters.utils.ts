import { ROLES, routeStepsKebab } from '@/constants/protocols';
import { Comment } from '@/interface/comment.interface';
import { IProtocolComment } from '@/interface/protocol.interface';
import { isBeforeDate } from '@utils/date.utils';
import {
  ALL_COMMENTERS,
  COMMENT_STATUSES,
  COMMENTER_ROLE_ORDER,
  MASKED_NAME,
  PEOPLE_ROLE_ORDER,
  PERSON_COLORS,
  REVIEWER_RECORD_ROLES,
} from '../constants';
import { ICommenter, TCommentStatus, TPersonRole } from '../types';

export const isMasked = (comment: Comment) =>
  !comment.created_by_fullname || comment.created_by_fullname === MASKED_NAME;

// One key per person: their name when it is shown, else their review assignment or role
export function commenterKey(comment: Comment) {
  if (!isMasked(comment)) return `name:${comment.created_by_fullname}`;
  if (comment.reviewer) return `reviewer:${comment.reviewer}`;
  return `role:${comment.comment_by}`;
}

export const reviewerCommenterKey = (reviewerName: string) =>
  `name:${reviewerName}`;

export function getCommenters(
  groups: IProtocolComment[],
  roleLabel: (role: Comment['comment_by'], number?: number) => string,
): ICommenter[] {
  const commenters = new Map<string, ICommenter>();
  groups.forEach((group) =>
    group.comments.forEach((comment) => {
      const key = commenterKey(comment);
      const existing = commenters.get(key);
      if (existing) {
        existing.count += 1;
        return;
      }
      commenters.set(key, {
        key,
        label: isMasked(comment) ? '' : comment.created_by_fullname,
        role: comment.comment_by,
        count: 1,
      });
    }),
  );

  const sorted = [...commenters.values()].sort(
    (a, b) =>
      COMMENTER_ROLE_ORDER.indexOf(a.role) -
      COMMENTER_ROLE_ORDER.indexOf(b.role),
  );
  let reviewerNumber = 0;
  sorted.forEach((commenter) => {
    if (commenter.label) return;
    if (commenter.role === ROLES.REVIEWER) {
      reviewerNumber += 1;
      commenter.label = roleLabel(commenter.role, reviewerNumber);
    } else {
      commenter.label = roleLabel(commenter.role);
    }
  });
  return sorted;
}

export function filterByCommenter(
  groups: IProtocolComment[],
  commenter: string,
): IProtocolComment[] {
  if (commenter === ALL_COMMENTERS) return groups;
  return groups
    .map((group) => ({
      ...group,
      comments: group.comments.filter(
        (comment) => commenterKey(comment) === commenter,
      ),
    }))
    .filter((group) => group.comments.length > 0);
}

export const countComments = (groups: IProtocolComment[]) =>
  groups.reduce((total, group) => total + group.comments.length, 0);

export const countOpenComments = (groups: IProtocolComment[]) =>
  groups.reduce(
    (total, group) =>
      total + group.comments.filter((comment) => !comment.is_resolved).length,
    0,
  );

export const countCommentsSince = (
  groups: IProtocolComment[],
  since?: string | null,
) =>
  since
    ? groups.reduce(
        (total, group) =>
          total +
          group.comments.filter(
            (comment) => !isBeforeDate(comment.created_at, since),
          ).length,
        0,
      )
    : countComments(groups);

export const personColor = (index: number) =>
  PERSON_COLORS[index % PERSON_COLORS.length];

export function hasStatus(comment: Comment, status: TCommentStatus) {
  switch (status) {
    case 'to_send':
      return (
        comment.is_actionable &&
        comment.visible_to_submitter &&
        !comment.is_resolved
      );
    case 'internal':
      return !comment.visible_to_submitter;
    case 'resolved':
      return comment.is_resolved;
    default:
      return true;
  }
}

export function filterByStatus(
  groups: IProtocolComment[],
  status: TCommentStatus,
): IProtocolComment[] {
  if (status === 'all') return groups;
  return groups
    .map((group) => ({
      ...group,
      comments: group.comments.filter((comment) => hasStatus(comment, status)),
    }))
    .filter((group) => group.comments.length > 0);
}

export const asStatus = (value: string | null): TCommentStatus =>
  COMMENT_STATUSES.includes(value as TCommentStatus)
    ? (value as TCommentStatus)
    : 'all';

export const reviewerRecordRole = (role: string): TPersonRole =>
  REVIEWER_RECORD_ROLES.includes(role as TPersonRole)
    ? (role as TPersonRole)
    : ROLES.REVIEWER;

export const peopleRoleRank = (role: TPersonRole) => {
  const rank = PEOPLE_ROLE_ORDER.indexOf(role);
  return rank === -1 ? PEOPLE_ROLE_ORDER.length : rank;
};

export const tabRank = (tab: string) => {
  const rank = routeStepsKebab.indexOf(tab);
  return rank === -1 ? routeStepsKebab.length : rank;
};
