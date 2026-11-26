import useProtocolReview from '@/queries/protocolQuery';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import useIsLeadSecretary from '@pages/auth/protocolReview/hooks/useIsLeadSecretary';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useSecretaryConflictNotice from '@pages/auth/protocolReview/hooks/useSecretaryConflictNotice';
import { renderHook } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('@pages/auth/protocolReview/hooks/useIsLeadSecretary', () => ({
  default: vi.fn(() => true),
}));
vi.mock('@/queries/protocolQuery', () => ({ default: vi.fn() }));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewer', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useSecretaryConflictNotice', () => ({
  default: vi.fn(),
}));
// Only asked for an assistant secretary (decision letter access)
vi.mock('@pages/auth/protocolReview/hooks/useProtocolActiveReview', () => ({
  default: vi.fn(() => [undefined, {}]),
}));

type Overrides = {
  enabled?: boolean;
  reviewType?: string;
  marked?: boolean;
  applicable?: boolean;
  feedback?: string;
  decisionLetter?: string;
  reviewerStatus?: string;
  status?: string;
  invited?: boolean;
  noReviewers?: boolean;
};

function setup(o: Overrides = {}) {
  vi.mocked(useProtocolReview).mockReturnValue([
    {
      summary: {
        status: o.status ?? 'under_review',
        stage: 'initial_submission',
      },
      about: {
        is_marked_for_meeting: o.marked ?? false,
        is_applicable_for_meeting: o.applicable ?? true,
        meeting_feedback: o.feedback ?? '',
        decision_letter: o.decisionLetter ?? '',
        has_conflict_of_interest_for_secretary: false,
      },
      review_and_approval: {
        review_type: o.reviewType ?? 'expedited_review',
        expedited_meeting_enabled: o.enabled ?? true,
      },
    } as never,
    {} as never,
  ]);
  vi.mocked(useSecretaryConflictNotice).mockReturnValue({
    currentRole: 'secretary',
    hasConflictedSecretaryRole: false,
    hasDelegatedProtocolAdminRole: false,
  } as never);
  // The hook asks once for accepted reviewers and once for invited ones.
  vi.mocked(useProtocolReviewer).mockImplementation(((args?: {
    filters?: string;
  }) =>
    args?.filters?.includes('reviewer_status=invited')
      ? [o.invited ? [{ reviewer_status: 'invited' }] : [], {}]
      : [
          o.noReviewers
            ? []
            : [
                {
                  reviewer_status: 'accepted',
                  status: o.reviewerStatus ?? 'completed',
                },
              ],
          {},
        ]) as never);
  vi.mocked(useProtocolComments).mockReturnValue([[], {} as never] as never);
  return renderHook(() => useReviewSummary(), {
    wrapper: ({ children }) => <MemoryRouter>{children}</MemoryRouter>,
  }).result.current;
}

describe('Expedited protocols and board meetings', () => {
  beforeEach(() => vi.clearAllMocks());

  test('can be marked for a meeting when the IRC allows it and reviews are in', () => {
    const summary = setup();
    expect(summary.canScheduleMeeting).toBe(true);
    expect(summary.canMakeDecision).toBe(true);
  });

  test('no decision or meeting before reviewers are assigned', () => {
    const summary = setup({ noReviewers: true });
    expect(summary.canScheduleMeeting).toBe(false);
    expect(summary.canMakeDecision).toBe(false);
  });

  test('waits while an invited reviewer has not answered', () => {
    const summary = setup({ invited: true });
    expect(summary.canScheduleMeeting).toBe(false);
    expect(summary.canMakeDecision).toBe(false);
  });

  test('cannot be marked when the IRC does not allow it', () => {
    expect(setup({ enabled: false }).canScheduleMeeting).toBe(false);
  });

  test('cannot be marked while a review is pending', () => {
    const summary = setup({ reviewerStatus: 'assigned' });
    expect(summary.canScheduleMeeting).toBe(false);
    expect(summary.canMakeDecision).toBe(false);
  });

  test('waits for the meeting feedback once marked', () => {
    const summary = setup({ marked: true, applicable: false });
    expect(summary.canMakeDecision).toBe(false);
    expect(summary.canChangeReviewType).toBe(false);
  });

  test('decision and review type change open up after the meeting', () => {
    const summary = setup({
      marked: false,
      applicable: false,
      feedback: 'Discussed',
    });
    expect(summary.canMakeDecision).toBe(true);
    expect(summary.canChangeReviewType).toBe(true);
  });

  test('review type stays locked after a decision letter is drafted', () => {
    expect(
      setup({ marked: false, applicable: false, decisionLetter: '<p>x</p>' })
        .canChangeReviewType,
    ).toBe(false);
  });

  test('approved expedited protocols are not marked by hand', () => {
    expect(setup({ status: 'approved' }).canMarkFullBoardMeeting).toBe(false);
  });

  test('approved full board protocols can still be marked', () => {
    expect(
      setup({ status: 'approved', reviewType: 'full_board_review' })
        .canMarkFullBoardMeeting,
    ).toBe(true);
  });

  test('full board behaviour is unchanged', () => {
    const summary = setup({ reviewType: 'full_board_review', enabled: false });
    expect(summary.canScheduleMeeting).toBe(true);
    expect(summary.canMakeDecision).toBe(false);
  });

  test('other secretaries of the IRC follow it read-only', () => {
    vi.mocked(useIsLeadSecretary).mockReturnValue(false);
    const summary = setup({
      marked: false,
      applicable: false,
      feedback: 'Discussed',
    });
    vi.mocked(useIsLeadSecretary).mockReturnValue(true);
    expect(summary.isAdminSecretaryRole).toBe(false);
    expect(summary.canMakeDecision).toBe(false);
    expect(summary.canChangeReviewType).toBe(false);
    expect(summary.canMarkFullBoardMeeting).toBe(false);
  });
});
