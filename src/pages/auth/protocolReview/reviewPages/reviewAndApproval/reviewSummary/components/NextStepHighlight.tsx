import { PROTOCOL_STAGES, PROTOCOL_STATUS } from '@/constants/protocols';
import { Badge, Box, rem } from '@mantine/core';
import { PropsWithChildren } from 'react';
import useReviewSummary from '../hooks/useReviewSummary';

// Review states that have a next-step message (lang protocol.yaml
// statusPage.secretary.reviewState)
const NEXT_STEP_KEYS = [
  'assign_reviewers',
  'replace_declined',
  'waiting_acceptance',
  'reviews_in_progress',
  'review_overdue',
  'review_resubmission',
  'reviews_in',
  'mark_for_meeting',
  'waiting_meeting',
  'meeting_held',
  'meeting_decided',
  'exempt_decide',
];

/**
 * The lead secretary's next step while the protocol is under review
 * (review_and_approval.review_state.key), or null when there is none to show.
 */
export function useNextStepKey(): string | null {
  const { protocol, isAdminSecretaryRole, status, stage } = useReviewSummary();
  if (
    !isAdminSecretaryRole ||
    status !== PROTOCOL_STATUS.UNDER_REVIEW ||
    ![
      PROTOCOL_STAGES.INITIAL_SUBMISSION,
      PROTOCOL_STAGES.REVISED_RESUBMISSION,
    ].includes(stage as PROTOCOL_STAGES)
  ) {
    return null;
  }
  const key = protocol?.review_and_approval?.review_state?.key;
  return key && NEXT_STEP_KEYS.includes(key) ? key : null;
}

/** Outlines the control for the secretary's next step, with a "Next step" badge */
export default function NextStepHighlight({
  steps,
  children,
}: PropsWithChildren<{ steps: string[] }>) {
  const nextStep = useNextStepKey();
  if (!nextStep || !steps.includes(nextStep)) return <>{children}</>;

  return (
    <Box
      pos="relative"
      p={rem(4)}
      className="rounded-2xl border-2 border-[var(--mantine-color-blue-5)]"
      data-testid="next-step-highlight"
    >
      <Badge
        size="sm"
        color="blue"
        pos="absolute"
        top={rem(-10)}
        right={rem(16)}
        style={{ zIndex: 1 }}
      >
        Next step
      </Badge>
      {children}
    </Box>
  );
}
