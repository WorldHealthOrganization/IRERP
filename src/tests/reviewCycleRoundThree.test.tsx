import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolReview from '@/queries/protocolQuery';
import CommentProvider, {
  useCommentContext,
} from '@components/ViewComponents/contexts/commentContext';
import useFetch from '@hooks/useFetch';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import NextStepHighlight from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/NextStepHighlight';
import FlaggedComments from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/flaggedComments';
import MeetingScheduleModal from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/scheduleMeeting/components/MeetingScheduleModal';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

vi.mock('@/queries/protocolQuery', () => ({
  default: vi.fn(),
  protocolReViewQueryOptions: (id: ID) => ({
    queryKey: ['dwarf-protocol-object', id],
  }),
}));
vi.mock('@hooks/useFetch', () => ({ default: vi.fn() }));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary',
  () => ({ default: vi.fn() }),
);
vi.mock('@hooks/comments/useCommentBulkActionsMutation', () => ({
  default: () => ({ mutate: vi.fn(), isPending: false }),
  useCommentBulkResolveMutation: () => ({ mutate: vi.fn(), isPending: false }),
}));

function renderIt(node: React.ReactNode) {
  return render(
    <TestProvider>
      <MemoryRouter>{node}</MemoryRouter>
    </TestProvider>,
  );
}

describe('Reply box', () => {
  test('opens for the comment that was clicked, not every comment on the field', () => {
    const { result } = renderHook(() => useCommentContext(), {
      wrapper: CommentProvider,
    });
    act(() => result.current.toggleReplyBox(1));
    expect(result.current.replyingToId).toBe(1);
    act(() => result.current.toggleReplyBox(2));
    expect(result.current.replyingToId).toBe(2);
    act(() => result.current.toggleReplyBox(2));
    expect(result.current.replyingToId).toBeNull();
  });
});

describe('Next step highlight', () => {
  const summary = (key: string) =>
    vi.mocked(useReviewSummary).mockReturnValue({
      isAdminSecretaryRole: true,
      status: 'under_review',
      stage: 'initial_submission',
      protocol: { review_and_approval: { review_state: { key } } },
    } as never);

  test('outlines the control for the current step', () => {
    summary('assign_reviewers');
    renderIt(
      <NextStepHighlight steps={['assign_reviewers']}>
        <span>Assign</span>
      </NextStepHighlight>,
    );
    expect(screen.getByTestId('next-step-highlight')).toBeTruthy();
    expect(screen.getByText('Next step')).toBeTruthy();
  });

  test('points at the decision once the board meeting has decided', () => {
    summary('meeting_decided');
    renderIt(
      <NextStepHighlight
        steps={['reviews_in', 'meeting_held', 'meeting_decided']}
      >
        <span>Decision</span>
      </NextStepHighlight>,
    );
    expect(screen.getByTestId('next-step-highlight')).toBeTruthy();
  });

  test('leaves other controls alone', () => {
    summary('reviews_in_progress');
    renderIt(
      <NextStepHighlight steps={['assign_reviewers']}>
        <span>Assign</span>
      </NextStepHighlight>,
    );
    expect(screen.queryByTestId('next-step-highlight')).toBeNull();
  });
});

describe('Flagged comments', () => {
  test('tells the secretary screening can be completed when none are left', () => {
    vi.mocked(useProtocolComments).mockReturnValue([
      [],
      { isLoading: false },
    ] as never);
    vi.mocked(useReviewSummary).mockReturnValue({
      isSecretaryRole: true,
      status: 'under_initial_screening',
      stage: 'initial_submission',
      protocol: { permissions: { can_comment: true } },
    } as never);
    renderIt(<FlaggedComments />);
    // Translations render as keys in tests; the info alert is shown
    expect(screen.getByRole('alert')).toBeTruthy();
  });

  test('hides resolve and keep-internal while pending resubmission', () => {
    vi.mocked(useProtocolComments).mockReturnValue([
      [{ tab: 'about', comments: [{ id: 1, is_resolved: false }] }],
      { isLoading: false },
    ] as never);
    vi.mocked(useReviewSummary).mockReturnValue({
      isSecretaryRole: true,
      status: 'under_initial_screening',
      stage: 'pending_resubmission',
      protocol: { permissions: { can_comment: true } },
    } as never);
    vi.mocked(useProtocolReview).mockReturnValue([{}, {}] as never);
    renderIt(<FlaggedComments />);
    expect(screen.queryByText('Resolve all')).toBeNull();
    expect(screen.queryByText(/Keep selected internal/)).toBeNull();
  });
});

describe('Mark for meeting', () => {
  const mutate = vi.fn();
  beforeEach(() => {
    mutate.mockReset();
    vi.mocked(useFetch).mockImplementation(((url: string) =>
      url.includes('fullboard-reasons')
        ? {
            data: {
              data: { results: [{ id: 3, details: 'Higher risk' }] },
            },
            isLoading: false,
          }
        : { mutate, isPending: false }) as never);
  });

  test('asks whether to add the protocol to the open meeting, keeping it by default', () => {
    vi.mocked(useProtocolReview).mockReturnValue([
      {
        review_and_approval: {
          open_meeting: {
            id: 7,
            irc: 2,
            title: 'Board',
            status: 'scheduled',
            meeting_date: '2026-11-02',
            meeting_time: '10:00:00',
            has_unconfirmed_changes: false,
            is_pending_for_protocol: false,
            can_manage: true,
          },
        },
      },
      {},
    ] as never);
    renderIt(<MeetingScheduleModal />);
    // Translations render as keys in tests
    const keep = screen.getByLabelText(/openMeeting\.keep/) as HTMLInputElement;
    expect(keep.checked).toBe(true);
    fireEvent.click(screen.getByLabelText(/openMeeting\.add$/));
    expect(screen.getByText(/openMeeting\.addScheduledHint/)).toBeTruthy();
  });

  test('a scheduled meeting whose date has passed is not offered', () => {
    vi.mocked(useProtocolReview).mockReturnValue([
      {
        review_and_approval: {
          open_meeting: {
            id: 7,
            irc: 2,
            title: 'Board',
            status: 'scheduled',
            meeting_date: '2026-10-30',
            can_manage: true,
            is_date_passed: true,
          },
        },
      },
      {},
    ] as never);
    renderIt(<MeetingScheduleModal />);
    expect(screen.queryByLabelText(/openMeeting\.add$/)).toBeNull();
    expect(screen.getByTestId('open-meeting-passed')).toBeTruthy();
  });

  test('without an open meeting there is nothing to choose', () => {
    vi.mocked(useProtocolReview).mockReturnValue([
      { review_and_approval: { open_meeting: null } },
      {},
    ] as never);
    renderIt(<MeetingScheduleModal />);
    expect(screen.queryByLabelText(/openMeeting\.keep/)).toBeNull();
  });
});

describe('Assistant secretary after the reviews', () => {
  test('waits, without the notify option, until every reviewer has completed', async () => {
    const { default: AssistantReviewDecision } =
      await import('@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/underReviewApprovalReviewSummary/underReviewApprovalContent/components/AssistantReviewDecision');
    vi.mocked(useProtocolComments).mockReturnValue([[], {}] as never);
    vi.mocked(useFetch).mockReturnValue({ mutate: vi.fn() } as never);
    renderIt(
      <AssistantReviewDecision canSendForRevision areReviewsIn={false} />,
    );
    expect(screen.getByTestId('assistant-waiting-reviews')).toBeTruthy();
    expect(screen.queryByText(/Notify Lead Secretary/)).toBeNull();
  });

  test('offers the notify option once the reviews are in', async () => {
    const { default: AssistantReviewDecision } =
      await import('@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/underReviewApprovalReviewSummary/underReviewApprovalContent/components/AssistantReviewDecision');
    vi.mocked(useProtocolComments).mockReturnValue([[], {}] as never);
    vi.mocked(useFetch).mockReturnValue({ mutate: vi.fn() } as never);
    renderIt(<AssistantReviewDecision canSendForRevision areReviewsIn />);
    expect(
      screen.getByText('Notify Lead Secretary to Proceed with Review'),
    ).toBeTruthy();
  });
});
