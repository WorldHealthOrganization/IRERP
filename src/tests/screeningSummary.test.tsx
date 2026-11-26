import { TestProvider } from '@/tests/component/TestProvider';
import useIsLeadSecretary from '@pages/auth/protocolReview/hooks/useIsLeadSecretary';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import SecretaryScreeningReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/screeningReviewSummary';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

// The test setup renders translation keys instead of the English text
const S = 'protocolReview.tabs.review.tabs.reviewSummary.workflow.screening';

vi.mock('@pages/auth/protocolReview/hooks/useRole', () => ({
  default: () => ['secretary'],
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewer', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useIsLeadSecretary', () => ({
  default: vi.fn(),
}));
vi.mock('@hooks/useFetch', () => ({
  default: () => ({ data: { data: { results: [{ id: 1 }] } } }),
}));
// The parts inside the steps are covered elsewhere
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/workflow/AssignedToStrip',
  () => ({ default: () => <div data-testid="assigned-to" /> }),
);
vi.mock(
  '@pages/auth/protocolReview/components/protocolActions/components/CompleteScreeningButton',
  () => ({ default: () => <button data-testid="complete-screening" /> }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/screeningReviewSummary/components/secretaryProtocolActions',
  () => ({ default: () => <button data-testid="return-to-researcher" /> }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/flaggedComments',
  () => ({ default: () => <div data-testid="flagged-comments-list" /> }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/components/protocolStatus/initialSubmission/components/InitialSubmissionAction',
  () => ({ default: () => <div data-testid="assign-to-me" /> }),
);

const comment = (id: number, extra = {}) => ({
  id,
  tab: 'methodology',
  field_name: 'sample_size',
  comment_text: `Comment ${id}`,
  created_by_fullname: 'Asha Gurung',
  comment_by: 'assistant_secretary',
  is_actionable: true,
  is_resolved: false,
  visible_to_submitter: true,
  ...extra,
});

function setup({
  hasLead = true,
  stage = 'initial_submission',
  assistantStatus,
  myComments = 0,
  flagged = 0,
  isLead = true,
}: {
  isLead?: boolean;
  hasLead?: boolean;
  stage?: string;
  assistantStatus?: 'assigned' | 'completed';
  myComments?: number;
  flagged?: number;
}) {
  vi.mocked(useIsLeadSecretary).mockReturnValue(isLead);
  vi.mocked(useProtocolReviewUtils).mockReturnValue({
    stage,
    isPureSecretaryRole: true,
    protocolReviewRoute: '/protocol/1/about',
    protocol: {
      routing: { assigned_irc: 3 },
      review_and_approval: {
        has_assigned_ms: hasLead,
        resubmission:
          stage === 'revised_resubmission'
            ? { round: 2, resubmitted_at: '2026-10-27T05:29:25Z' }
            : null,
        assigned_ms_fullname: 'Ram Thapa',
        ms_assigned_date: '2026-10-12',
      },
    },
  } as never);
  vi.mocked(useProtocolReviewer).mockReturnValue([
    assistantStatus
      ? [
          {
            id: 7,
            reviewer_name: 'Asha Gurung',
            reviewer_role: 'assistant_secretary',
            reviewer_status: 'accepted',
            status: assistantStatus,
          },
        ]
      : [],
    { isLoading: false },
  ] as never);
  vi.mocked(useProtocolComments).mockImplementation(((
    _id: ID,
    options?: { filters?: string },
  ) => {
    const filters = options?.filters ?? '';
    const count = filters.startsWith('created_by')
      ? myComments
      : filters === 'is_actionable=true'
        ? flagged
        : flagged + myComments;
    const groups = count
      ? [
          {
            tab: 'methodology',
            comments: Array.from({ length: count }, (_, i) => comment(i)),
          },
        ]
      : [];
    return [groups, { isLoading: false }];
  }) as never);
}

const renderIt = () =>
  render(
    <TestProvider>
      <MemoryRouter>
        <SecretaryScreeningReviewSummary />
      </MemoryRouter>
    </TestProvider>,
  );

const stateOf = (id: string) =>
  screen.getByTestId(`workflow-step-${id}`).getAttribute('data-state');

describe('Screening summary', () => {
  test('a new submission starts with assigning the lead secretary', () => {
    setup({ hasLead: false });
    renderIt();
    expect(stateOf('screening-lead')).toBe('current');
    expect(screen.getByTestId('assign-to-me')).toBeTruthy();
    expect(screen.getByText(`${S}.next.assign`)).toBeTruthy();
  });

  test('the lead can screen it or delegate it', () => {
    setup({});
    renderIt();
    expect(stateOf('screening-lead')).toBe('done');
    expect(stateOf('screening-review')).toBe('current');
    expect(screen.getByText(`${S}.actions.screenYourself`)).toBeTruthy();
    expect(screen.getByText(`${S}.actions.assignAssistant`)).toBeTruthy();
  });

  test('a secretary who is not the lead cannot assign an assistant', () => {
    setup({ isLead: false });
    renderIt();
    expect(screen.getByText(`${S}.actions.screenYourself`)).toBeTruthy();
    expect(screen.queryByText(`${S}.actions.assignAssistant`)).toBeNull();
  });

  test('waits while the assistant secretary screens', () => {
    setup({ assistantStatus: 'assigned' });
    renderIt();
    expect(stateOf('screening-review')).toBe('current');
    expect(stateOf('screening-decision')).toBe('upcoming');
    expect(screen.getByTestId('next-step-card').dataset.waiting).toBe('true');
  });

  test('after the screening the lead decides on the page, Complete Screening included', () => {
    setup({ assistantStatus: 'completed', flagged: 2 });
    renderIt();
    expect(stateOf('screening-review')).toBe('done');
    expect(stateOf('screening-decision')).toBe('current');
    // The flagged comments are read right where the decision is made
    expect(screen.getByTestId('decision-flagged-comments')).toBeTruthy();
    expect(screen.getAllByTestId('decision-flagged-comment')).toHaveLength(2);
    // Just the comments: no section filter
    expect(screen.queryByTestId('flagged-comment-filters')).toBeNull();
    expect(screen.getByTestId('complete-screening')).toBeTruthy();
    expect(screen.getByTestId('return-to-researcher')).toBeTruthy();
  });

  test('with no assistant assigned, the lead can complete the screening without any comments', () => {
    setup({});
    renderIt();
    expect(stateOf('screening-review')).toBe('current');
    expect(stateOf('screening-decision')).toBe('current');
    expect(screen.getByTestId('complete-screening')).toBeTruthy();
    expect(screen.getByText(`${S}.decision.ready`)).toBeTruthy();
    // The IRC has assistant secretaries, none assigned to this protocol
    expect(screen.getByText(`${S}.actions.assignAssistant`)).toBeTruthy();
  });

  test('a resubmission screened alone can be completed without new comments', () => {
    setup({ stage: 'revised_resubmission' });
    renderIt();
    expect(stateOf('screening-decision')).toBe('current');
    expect(screen.getByTestId('complete-screening')).toBeTruthy();
  });

  test('without a lead secretary the decision stays locked', () => {
    setup({ hasLead: false });
    renderIt();
    expect(stateOf('screening-decision')).toBe('upcoming');
  });

  test('screening it yourself moves on to the decision', () => {
    setup({ myComments: 3 });
    renderIt();
    expect(stateOf('screening-decision')).toBe('current');
    expect(screen.getByText(`${S}.next.decide`)).toBeTruthy();
  });

  test('with the researcher, the page waits and offers no decision', () => {
    setup({ stage: 'pending_resubmission', assistantStatus: 'completed' });
    renderIt();
    expect(screen.getByText(`${S}.next.withResearcher`)).toBeTruthy();
    expect(stateOf('screening-decision')).toBe('done');
    expect(screen.queryByTestId('complete-screening')).toBeNull();
  });

  test('a resubmission says so, with its round, and the lead need not wait for the assistant', () => {
    setup({ stage: 'revised_resubmission', assistantStatus: 'assigned' });
    renderIt();
    expect(stateOf('screening-review')).toBe('done');
    expect(stateOf('screening-decision')).toBe('current');
    expect(screen.getByTestId('next-step-card').dataset.waiting).toBe('false');
    expect(screen.getByTestId('screening-round').textContent).toContain(
      `${S}.screening.resubmitted.round`,
    );
    expect(screen.getByTestId('resubmitted-note')).toBeTruthy();
    expect(screen.getByText(`${S}.next.resubmittedWaiting`)).toBeTruthy();
    expect(
      screen.getAllByText(`${S}.screening.resubmitted.by`).length,
    ).toBeGreaterThan(0);
  });

  test('a first-round screening shows no round', () => {
    setup({ assistantStatus: 'assigned' });
    renderIt();
    expect(screen.queryByTestId('screening-round')).toBeNull();
    expect(screen.queryByTestId('resubmitted-note')).toBeNull();
  });
});
