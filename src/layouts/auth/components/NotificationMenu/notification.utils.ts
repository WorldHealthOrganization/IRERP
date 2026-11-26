import {
  differenceInDays,
  differenceInMonths,
  format,
  formatDistanceToNow,
} from 'date-fns';

export function formatNotificationDate(date: string) {
  if (!date) return '';

  const formattedFullDate = format(new Date(date), 'MMM d, yyyy');

  const formattedMD = format(new Date(date), 'MMM d');

  const distance = formatDistanceToNow(new Date(date), {
    addSuffix: true,
  });

  const isLessThanAMonth = differenceInMonths(new Date(), new Date(date)) < 1;
  const isLessThanADay = differenceInDays(new Date(), new Date(date)) < 1;

  return isLessThanAMonth
    ? isLessThanADay
      ? distance
      : `${distance}, ${formattedMD}`
    : formattedFullDate;
}

const RESUBMISSION_KEYS = [
  'protocol_requested_for_resubmission',
  'protocol_resubmission_confirmation_to_submitter',
  'protocol_resubmission_alert_to_secretary',
  'protocol_resubmission_alert_to_asst_secretary',
  'protocol_resubmission_alert_to_reviewers',
];

const CATEGORY_BADGE_COLORS: Record<string, string> = {
  submission: 'teal',
  review: 'blue',
  decision: 'green',
  amendment: 'violet',
  post_approval: 'cyan',
  payment: 'yellow',
  irc_registration: 'indigo',
  membership: 'gray',
  announcement: 'pink',
};

/**
 * Badge colour for a notification's event. Resubmissions stand out in orange
 * so they are not mistaken for review completions in the same category.
 */
export function getEventBadgeColor(
  notificationType?: string,
  category?: string | null,
) {
  if (notificationType && RESUBMISSION_KEYS.includes(notificationType)) {
    return 'orange';
  }
  return (category && CATEGORY_BADGE_COLORS[category]) || 'gray';
}
