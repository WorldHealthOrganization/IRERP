import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { AUTH_REVIEWER_PROTOCOLS_ROUTE } from '@/route-names';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { createRoutePath } from '@utils/route.utils';

export const REVIEWERS_URL = 'reports/irc-reviewers';
export const REVIEWER_PROTOCOLS_URL = 'reports/irc-reviewer-protocols';
export const COMPLETED_REVIEWS_EXCEL_URL = `${REVIEWERS_URL}/completed-reviews/excel/`;

// Reviewer assignment status sent by the backend (Reviewer.reviewer_status)
export const REVIEWER_STATUS_VALUES = [
  PROTOCOL_REVIEWER_STATUS.INVITED,
  PROTOCOL_REVIEWER_STATUS.ACCEPTED,
  PROTOCOL_REVIEWER_STATUS.DECLINED,
  PROTOCOL_STATUS.REVIEW_COMPLETED,
  PROTOCOL_REVIEWER_STATUS.UNASSIGNED,
  PROTOCOL_REVIEWER_STATUS.INACTIVE,
] as const;

// Protocol statuses a reviewed protocol can have (drafts are never reviewed)
export const REVIEWED_PROTOCOL_STATUS_VALUES = [
  PROTOCOL_STATUS.INITIAL_SCREENING,
  PROTOCOL_STATUS.PENDING_APPROVAL,
  PROTOCOL_STATUS.UNDER_REVIEW,
  PROTOCOL_STATUS.APPROVED,
  PROTOCOL_STATUS.REJECTED,
  PROTOCOL_STATUS.WITHDRAWN,
  PROTOCOL_STATUS.SUSPENDED,
  PROTOCOL_STATUS.TERMINATED,
  PROTOCOL_STATUS.COMPLETED,
] as const;

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: normalizeSnakeCase(value) }));

export const reviewerStatusOptions = toOptions(REVIEWER_STATUS_VALUES);
export const protocolStatusOptions = toOptions(REVIEWED_PROTOCOL_STATUS_VALUES);

type BadgeColors = { c: string; bg: string };

const DEFAULT_BADGE: BadgeColors = { c: 'gray.9', bg: 'gray.1' };

const STATUS_BADGES: Record<string, BadgeColors> = {
  // protocol status
  [PROTOCOL_STATUS.INITIAL_SCREENING]: { c: 'orange.9', bg: 'orange.1' },
  [PROTOCOL_STATUS.PENDING_APPROVAL]: { c: 'yellow.9', bg: 'yellow.1' },
  [PROTOCOL_STATUS.UNDER_REVIEW]: { c: 'purple.9', bg: 'purple.2' },
  [PROTOCOL_STATUS.APPROVED]: { c: 'green.9', bg: 'green.1' },
  [PROTOCOL_STATUS.COMPLETED]: { c: 'teal.9', bg: 'teal.1' },
  [PROTOCOL_STATUS.REJECTED]: { c: 'red.9', bg: 'red.1' },
  [PROTOCOL_STATUS.TERMINATED]: { c: 'red.9', bg: 'red.1' },
  [PROTOCOL_STATUS.SUSPENDED]: { c: 'red.9', bg: 'red.1' },
  // review / reviewer status
  [PROTOCOL_REVIEW_STATUS.ASSIGNED]: { c: 'blue.9', bg: 'blue.1' },
  [PROTOCOL_STATUS.REVIEW_COMPLETED]: { c: 'green.9', bg: 'green.1' },
  [PROTOCOL_REVIEWER_STATUS.INVITED]: { c: 'blue.9', bg: 'blue.1' },
  [PROTOCOL_REVIEWER_STATUS.ACCEPTED]: { c: 'teal.9', bg: 'teal.1' },
  [PROTOCOL_REVIEWER_STATUS.DECLINED]: { c: 'red.9', bg: 'red.1' },
};

export function getStatusBadgeColors(status?: string | null): BadgeColors {
  return (status && STATUS_BADGES[status]) || DEFAULT_BADGE;
}

/**
 * Where a reviewer's assignments stand. Every assignment is "Assigned"; the
 * other buckets split it (reviewers removed by the secretary are in none).
 * `value` is the review_state filter of the reviewer report API.
 */
export const REVIEW_BUCKETS = [
  { value: '', label: 'Assigned', countKey: 'total' },
  { value: 'awaiting', label: 'Awaiting Response', countKey: 'awaiting' },
  { value: 'in_review', label: 'In Review', countKey: 'inProgress' },
  { value: 'completed', label: 'Completed', countKey: 'completed' },
  { value: 'declined', label: 'Declined', countKey: 'declined' },
] as const;

/** The reviewer's assigned protocols page, optionally for one bucket. */
export const reviewerProtocolsPath = (
  reviewerId: ID,
  ircId?: string | null,
  reviewState?: string,
) =>
  createRoutePath(
    { reviewerId: String(reviewerId) },
    AUTH_REVIEWER_PROTOCOLS_ROUTE,
    [ircId && `irc=${ircId}`, reviewState && `review_state=${reviewState}`]
      .filter(Boolean)
      .join('&'),
  );
