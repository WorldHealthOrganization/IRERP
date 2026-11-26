import {
  PROTOCOL_REVIEW_TYPES,
  PROTOCOL_STAGES,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import useReviewSummary from '../hooks/useReviewSummary';

export const REVIEW_SECTION_IDS = {
  panel: 'review-panel',
  type: 'review-type',
  comments: 'flagged-comments',
  meeting: 'board-meeting',
  decision: 'decision',
} as const;

type TStep = 'type' | 'reviewers' | 'reviews' | 'meeting' | 'decision';

const STATE_STEP: Record<string, { step: TStep; target: string }> = {
  assign_reviewers: { step: 'reviewers', target: REVIEW_SECTION_IDS.panel },
  replace_declined: { step: 'reviewers', target: REVIEW_SECTION_IDS.panel },
  waiting_acceptance: { step: 'reviewers', target: REVIEW_SECTION_IDS.panel },
  reviews_in_progress: { step: 'reviews', target: REVIEW_SECTION_IDS.panel },
  review_overdue: { step: 'reviews', target: REVIEW_SECTION_IDS.panel },
  review_resubmission: {
    step: 'decision',
    target: REVIEW_SECTION_IDS.decision,
  },
  mark_for_meeting: { step: 'meeting', target: REVIEW_SECTION_IDS.meeting },
  waiting_meeting: { step: 'meeting', target: REVIEW_SECTION_IDS.meeting },
  reviews_in: { step: 'decision', target: REVIEW_SECTION_IDS.decision },
  meeting_held: { step: 'decision', target: REVIEW_SECTION_IDS.decision },
  meeting_decided: { step: 'decision', target: REVIEW_SECTION_IDS.decision },
  exempt_decide: { step: 'decision', target: REVIEW_SECTION_IDS.decision },
};

export function useReviewProgress() {
  const { protocol, status, stage, isAdminSecretaryRole } = useReviewSummary();
  const reviewType = protocol?.review_and_approval?.review_type;
  const state = protocol?.review_and_approval?.review_state;
  const isExempt = reviewType === PROTOCOL_REVIEW_TYPES.EXEMPT_FROM_REVIEW;
  const isMeetingTrack =
    reviewType === PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW ||
    (reviewType === PROTOCOL_REVIEW_TYPES.EXPEDITED_REVIEW &&
      !!protocol?.review_and_approval?.expedited_meeting_enabled &&
      (!!protocol?.about?.is_marked_for_meeting ||
        !!protocol?.about?.meeting_feedback));
  const steps: TStep[] = [
    'type',
    ...(isExempt ? [] : (['reviewers', 'reviews'] as TStep[])),
    ...(isMeetingTrack ? (['meeting'] as TStep[]) : []),
    'decision',
  ];
  const isWithChairperson = stage === PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW;
  const current = isWithChairperson
    ? { step: 'decision' as TStep, target: REVIEW_SECTION_IDS.decision }
    : state?.key
      ? STATE_STEP[state.key]
      : undefined;
  const isUnderReview =
    status === PROTOCOL_STATUS.UNDER_REVIEW &&
    [
      PROTOCOL_STAGES.INITIAL_SUBMISSION,
      PROTOCOL_STAGES.REVISED_RESUBMISSION,
      PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW,
    ].includes(stage as PROTOCOL_STAGES);
  return {
    steps,
    activeIndex: current ? Math.max(steps.indexOf(current.step), 0) : -1,
    current,
    stateKey: state?.key,
    decision: state?.decision ?? '',
    progress: state?.progress ?? '',
    isUnderReview,
    isWithChairperson,
    isLead: isAdminSecretaryRole,
  };
}
