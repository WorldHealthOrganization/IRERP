import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolReview from '@/queries/protocolQuery';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { getReviewerState } from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolReviewers/helpers/reviewerState';
import NextStepCard from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/workflow/NextStepCard';
import ReviewerStatusList from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/workflow/ReviewerStatusList';
import WorkflowStep from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/workflow/WorkflowStep';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import SecretaryUnderReviewApprovalContent from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/underReviewApprovalReviewSummary/underReviewApprovalContent';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

// The test setup renders translation keys instead of the English text
const W = 'protocolReview.tabs.review.tabs.reviewSummary.workflow';

vi.mock('@pages/auth/protocolReview/hooks/useIsLeadSecretary', () => ({
  default: () => true,
}));
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary',
  () => ({
    default: vi.fn(),
  }),
);
vi.mock('@/queries/protocolQuery', () => ({ default: vi.fn() }));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewer', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolActiveReview', () => ({
  default: () => [undefined],
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: () => ({ stage: 'initial_submission', isPureSecretaryRole: true }),
}));
// The parts inside the steps are covered by their own tests
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/workflow/AssignedToStrip',
  () => ({
    default: () => <div data-testid="assigned-to" />,
  }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolDecision',
  () => ({
    default: () => <div data-testid="protocol-decision" />,
  }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/flaggedComments',
  () => ({
    default: () => <div data-testid="flagged-comments-list" />,
  }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/scheduleMeeting',
  () => ({
    default: () => <div data-testid="schedule-meeting" />,
  }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/ReviewTypeSelectedComponent',
  () => ({
    default: () => <div data-testid="review-type-selected" />,
  }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/underReviewApprovalReviewSummary/components/ReviewTypeFields',
  () => ({
    default: () => <div data-testid="review-type-form" />,
  }),
);

function setup(
  key: string | undefined,
  {
    reviewType = 'full_board_review' as string | null,
    isAdminSecretaryRole = true,
    canMakeDecision = false,
    canScheduleMeeting = true,
    flagged = 0,
    stage = 'initial_submission',
    about = {},
  } = {},
) {
  const protocol = {
    about,
    summary: { stage },
    permissions: {},
    review_and_approval: {
      review_type: reviewType,
      review_state: key ? { key, progress: '1/3' } : undefined,
    },
  };
  vi.mocked(useReviewSummary).mockReturnValue({
    isAdminSecretaryRole,
    isAssistantSecretaryRole: !isAdminSecretaryRole,
    canMakeDecision,
    canScheduleMeeting,
    status: 'under_review',
    stage,
    protocol,
  } as never);
  vi.mocked(useProtocolReview).mockReturnValue([protocol] as never);
  const flaggedGroups = flagged
    ? [
        {
          tab: 'methodology',
          comments: Array.from({ length: flagged }, (_, i) => ({
            id: i,
            tab: 'methodology',
            field_name: 'sample_size',
            comment_text: 'x'.repeat(i ? 20 : 400),
            comment_by: 'reviewer',
            is_resolved: false,
          })),
        },
      ]
    : [];
  vi.mocked(useProtocolComments).mockReturnValue([
    flaggedGroups,
    { isLoading: false },
  ] as never);
  vi.mocked(useProtocolReviewer).mockReturnValue([
    [],
    { isLoading: false },
  ] as never);
}

const renderIt = (node: ReactNode) =>
  render(
    <TestProvider>
      <MemoryRouter>{node}</MemoryRouter>
    </TestProvider>,
  );

const stateOf = (id: string) =>
  screen.getByTestId(`workflow-step-${id}`).getAttribute('data-state');

describe('Workflow step', () => {
  test('the current step is open with its controls', () => {
    renderIt(
      <WorkflowStep id="x" number={2} title="Reviews" state="current">
        <div>controls</div>
      </WorkflowStep>,
    );
    expect(screen.getByText(`${W}.current`)).toBeTruthy();
    expect(screen.getByText('controls')).toBeTruthy();
  });

  test('an upcoming step says what it waits for and has no controls', () => {
    renderIt(
      <WorkflowStep
        id="x"
        number={3}
        title="Decision"
        state="upcoming"
        summary="Available later"
      >
        <div>controls</div>
      </WorkflowStep>,
    );
    expect(screen.getByText('Available later')).toBeTruthy();
    expect(screen.queryByText('controls')).toBeNull();
  });
});

describe('Next step card', () => {
  test('the action button does the next step', async () => {
    const onClick = vi.fn();
    renderIt(
      <NextStepCard
        message="Assign reviewers"
        action={{ label: 'Go', onClick }}
      />,
    );
    await userEvent.click(screen.getByTestId('next-step-action'));
    expect(onClick).toHaveBeenCalled();
  });

  test('waiting on someone else has no button', () => {
    renderIt(<NextStepCard message="Reviews in progress" waiting />);
    expect(screen.getByText(`${W}.waiting`)).toBeTruthy();
    expect(screen.queryByTestId('next-step-action')).toBeNull();
  });
});

describe('Under review summary', () => {
  test('steps follow the review: a full board review waiting for its meeting', () => {
    setup('waiting_meeting');
    renderIt(<SecretaryUnderReviewApprovalContent />);
    expect(stateOf('review-type')).toBe('done');
    expect(stateOf('reviews')).toBe('done');
    expect(stateOf('board-meeting')).toBe('current');
    expect(stateOf('decision')).toBe('upcoming');
    // Waiting for the meeting: no button, the next step is said once
    expect(screen.getAllByTestId('next-step-card')).toHaveLength(1);
    expect(screen.queryByTestId('next-step-action')).toBeNull();
    expect(screen.getByTestId('assigned-to')).toBeTruthy();
  });

  test('assigning reviewers is part of the Reviews step, with its button on top', () => {
    setup('assign_reviewers');
    renderIt(<SecretaryUnderReviewApprovalContent />);
    expect(stateOf('reviews')).toBe('current');
    expect(screen.getByTestId('next-step-action').textContent).toContain(
      `${W}.actions.assignReviewer`,
    );
  });

  test('round 2 without reassigned reviewers opens the decision', () => {
    setup('review_resubmission', {
      reviewType: 'expedited_review',
      canMakeDecision: true,
    });
    renderIt(<SecretaryUnderReviewApprovalContent />);
    expect(stateOf('reviews')).toBe('done');
    expect(stateOf('decision')).toBe('current');
    expect(screen.getByTestId('protocol-decision')).toBeTruthy();
    expect(screen.getByTestId('next-step-action').textContent).toContain(
      `${W}.actions.goToDecision`,
    );
  });

  test('an exempt review has no Reviews or meeting step', () => {
    setup('exempt_decide', { reviewType: 'exempt_from_review' });
    renderIt(<SecretaryUnderReviewApprovalContent />);
    expect(screen.queryByTestId('workflow-step-reviews')).toBeNull();
    expect(screen.queryByTestId('workflow-step-board-meeting')).toBeNull();
    expect(stateOf('decision')).toBe('current');
  });

  test('without a review type the lead chooses it first', () => {
    setup(undefined, { reviewType: null });
    renderIt(<SecretaryUnderReviewApprovalContent />);
    expect(stateOf('review-type')).toBe('current');
    expect(screen.getByTestId('review-type-form')).toBeTruthy();
    expect(screen.getByText(`${W}.next.chooseReviewType`)).toBeTruthy();
  });

  test('the assistant secretary follows without the lead buttons', () => {
    setup('mark_for_meeting', { isAdminSecretaryRole: false });
    renderIt(<SecretaryUnderReviewApprovalContent />);
    expect(screen.getByTestId('next-step-card').dataset.waiting).toBe('true');
  });

  test('the flagged comments are listed inside the Decision step', () => {
    setup('meeting_decided', { canMakeDecision: true, flagged: 2 });
    renderIt(<SecretaryUnderReviewApprovalContent />);
    expect(stateOf('decision')).toBe('current');
    const block = screen.getByTestId('decision-flagged-comments');
    expect(block.textContent).toContain(`${W}.decision.toResearcher`);
    expect(screen.getAllByTestId('decision-flagged-comment')).toHaveLength(2);
    // A long comment is cut short with "Read more"; a short one is not
    expect(screen.getAllByText(`${W}.decision.readMore`)).toHaveLength(1);
    expect(screen.getByTestId('protocol-decision')).toBeTruthy();
  });

  test('the reviewer comments are shown with the board meeting actions', () => {
    setup('mark_for_meeting', { flagged: 2 });
    renderIt(<SecretaryUnderReviewApprovalContent />);
    expect(stateOf('board-meeting')).toBe('current');
    expect(stateOf('decision')).toBe('upcoming');
    expect(screen.getAllByTestId('decision-flagged-comment')).toHaveLength(2);
    expect(screen.getByTestId('schedule-meeting')).toBeTruthy();
  });

  test('a protocol sent for revision says so', () => {
    setup('waiting_researcher', {
      stage: 'pending_resubmission',
      about: { decision: 'major_revision' },
    });
    renderIt(<SecretaryUnderReviewApprovalContent />);
    expect(screen.getByText(`${W}.next.withResearcher`)).toBeTruthy();
    expect(screen.getByTestId('next-step-card').dataset.waiting).toBe('true');
    expect(stateOf('decision')).toBe('done');
    expect(screen.getByText(`${W}.decision.returned`)).toBeTruthy();
  });

  test('a decided protocol shows every step done, read-only', () => {
    setup(undefined);
    renderIt(<SecretaryUnderReviewApprovalContent readOnly />);
    expect(screen.queryByTestId('next-step-card')).toBeNull();
    ['review-type', 'reviews', 'board-meeting', 'decision'].forEach((id) =>
      expect(stateOf(id)).toBe('done'),
    );
  });
});

const day = (offset: number) =>
  new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

const reviewer = (overrides: Record<string, unknown>) =>
  ({
    id: Math.random(),
    reviewer: 9,
    reviewer_name: 'Neeti Singh',
    reviewer_role: 'reviewer',
    reviewer_status: 'accepted',
    status: 'assigned',
    assigned_date: day(-10),
    deadline: day(5),
    ...overrides,
  }) as never;

describe('Reviewer status list', () => {
  test('one plain row per active reviewer, with progress and overdue', () => {
    vi.mocked(useProtocolReviewer).mockReturnValue([
      [
        reviewer({ status: 'completed' }),
        reviewer({ deadline: day(-1) }),
        reviewer({}),
        reviewer({ reviewer_status: 'declined' }),
      ],
      { isLoading: false },
    ] as never);
    renderIt(<ReviewerStatusList />);
    expect(screen.getAllByTestId('reviewer-status-row')).toHaveLength(3);
    const list = screen.getByTestId('reviewer-status-list').textContent ?? '';
    expect(list).toContain(`${W}.reviews.progress`);
    expect(list).toContain(`${W}.reviews.overdue`);
    expect(screen.getByTestId('assign-reviewer')).toBeTruthy();
  });

  test('a reviewer past the deadline counts as overdue, a declined one not at all', () => {
    expect(getReviewerState(reviewer({ deadline: day(-1) }))).toBe('overdue');
    expect(
      getReviewerState(reviewer({ status: 'completed', deadline: day(-1) })),
    ).toBe('completed');
    expect(getReviewerState(reviewer({ reviewer_status: 'declined' }))).toBe(
      'declined',
    );
    expect(getReviewerState(reviewer({}))).toBe('reviewing');
  });
});
