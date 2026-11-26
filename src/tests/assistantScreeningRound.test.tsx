import { TestProvider } from '@/tests/component/TestProvider';
import useOverallComment from '@pages/auth/protocolReview/hooks/useOverallComment';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import AssistentSecretaryScreeningReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/screeningReviewSummary/components/AssistentSecretaryScreeningReviewSummary';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

// The test setup renders translation keys instead of the English text
const S = 'protocolReview.tabs.review.tabs.reviewSummary.workflow.screening';

vi.mock('@pages/auth/protocolReview/hooks/useProtocolActiveReview', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useOverallComment', () => ({
  default: vi.fn(),
}));
// The parts inside the step are covered by their own tests
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/workflow/AssignedToStrip',
  () => ({ default: () => <div data-testid="assigned-to" /> }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/workflow/DecisionFlaggedComments',
  () => ({ default: () => <div data-testid="flagged-inline" /> }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/screeningReviewSummary/components/assistantSecretaryProtocolActions',
  () => ({ default: () => <div data-testid="assistant-actions" /> }),
);

const RESUBMITTED_AT = '2026-10-27T05:00:00Z';

function setup({
  stage,
  comments,
  overallAt,
}: {
  stage: string;
  comments: string[];
  overallAt?: string;
}) {
  vi.mocked(useProtocolActiveReview).mockReturnValue([
    { status: 'assigned', reviewer_name: 'Test Assistant' },
  ] as never);
  vi.mocked(useProtocolReviewUtils).mockReturnValue({
    stage,
    protocolReviewRoute: '/protocol/1/about',
    protocol: {
      review_and_approval: {
        resubmission:
          stage === 'revised_resubmission'
            ? { round: 2, resubmitted_at: RESUBMITTED_AT }
            : null,
      },
    },
  } as never);
  vi.mocked(useProtocolComments).mockImplementation(((
    _id: ID,
    options?: { filters?: string },
  ) =>
    options?.filters?.startsWith('created_by')
      ? [
          [
            {
              tab: 'methodology',
              comments: comments.map((created_at, id) => ({ id, created_at })),
            },
          ],
          { isLoading: false },
        ]
      : [[], { isLoading: false }]) as never);
  vi.mocked(useOverallComment).mockReturnValue([
    overallAt
      ? [{ id: 9, comment_text: 'Overall', created_at: overallAt }]
      : [],
  ] as never);
  render(
    <TestProvider>
      <MemoryRouter>
        <AssistentSecretaryScreeningReviewSummary />
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Assistant secretary screening, next round', () => {
  test('a resubmission shows the round, and splits this round from earlier ones', () => {
    setup({
      stage: 'revised_resubmission',
      // Two from the first round, one after the resubmission
      comments: [
        '2026-10-26T10:00:00Z',
        '2026-10-26T11:00:00Z',
        '2026-10-27T06:00:00Z',
      ],
      overallAt: '2026-10-26T12:00:00Z',
    });
    expect(screen.getByTestId('screening-round')).toBeTruthy();
    expect(screen.getByTestId('resubmitted-note')).toBeTruthy();
    expect(screen.getByText(`${S}.assistant.nextResubmitted`)).toBeTruthy();
    expect(screen.getByTestId('round-comment-count').textContent).toBe(
      `${S}.assistant.roundCommentCount`,
    );
    expect(screen.getByTestId('earlier-comments')).toBeTruthy();
    // The overall comment was written before the resubmission
    expect(screen.getByTestId('earlier-overall-comment')).toBeTruthy();
    expect(screen.getByTestId('flagged-inline')).toBeTruthy();
    expect(screen.getByTestId('assistant-actions')).toBeTruthy();
  });

  test('an overall comment written in this round is the current one', () => {
    setup({
      stage: 'revised_resubmission',
      comments: [],
      overallAt: '2026-10-27T07:00:00Z',
    });
    expect(screen.getByTestId('overall-comment')).toBeTruthy();
    expect(screen.queryByTestId('earlier-overall-comment')).toBeNull();
  });

  test('a first screening has no round or earlier comments', () => {
    setup({ stage: 'initial_submission', comments: ['2026-10-26T10:00:00Z'] });
    expect(screen.queryByTestId('screening-round')).toBeNull();
    expect(screen.queryByTestId('earlier-comments')).toBeNull();
    expect(screen.getByText(`${S}.assistant.next`)).toBeTruthy();
  });
});
