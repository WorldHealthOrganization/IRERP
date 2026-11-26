import { TestProvider } from '@/tests/component/TestProvider';
import useOverallComment from '@pages/auth/protocolReview/hooks/useOverallComment';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import ChairmanUnderReviewApprovalReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/chairmanReviewSummary/underReviewApprovalReviewSummary';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

// The test setup renders translation keys instead of the English text
const C = 'protocolReview.tabs.review.tabs.reviewSummary.chairperson';

vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary',
  () => ({ default: vi.fn() }),
);
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewer', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useOverallComment', () => ({
  default: vi.fn(),
}));
// The parts below are covered by their own tests
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/ProtocolReviewPanel',
  () => ({ default: () => <div data-testid="review-panel" /> }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolDecision',
  () => ({ default: () => <div data-testid="protocol-decision" /> }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/ReviewerOverallComment',
  () => ({ default: () => <div data-testid="overall-comment" /> }),
);

function setup({
  stage,
  comments = 0,
  decision,
}: {
  stage: string;
  comments?: number;
  decision?: string;
}) {
  vi.mocked(useReviewSummary).mockReturnValue({
    protocol: { summary: { stage } },
  } as never);
  vi.mocked(useProtocolComments).mockReturnValue([
    comments
      ? [
          {
            tab: 'ethics',
            comments: Array.from({ length: comments }, (_, i) => ({
              id: i,
              tab: 'ethics',
              field_name: 'consent',
              comment_text: `comment ${i}`,
              comment_by: 'chairman',
              created_at: '2026-10-20',
            })),
          },
        ]
      : [],
    { isLoading: false },
  ] as never);
  vi.mocked(useProtocolReviewer).mockReturnValue([
    decision ? [{ id: 1, reviewer_decision: decision }] : [],
    { isLoading: false },
  ] as never);
  vi.mocked(useOverallComment).mockReturnValue([[]] as never);
  render(
    <TestProvider>
      <MemoryRouter>
        <ChairmanUnderReviewApprovalReviewSummary />
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Chairperson summary', () => {
  test('with the chairperson: next step, own comments by section, then the decision', () => {
    setup({ stage: 'under_chairman_review', comments: 2 });
    expect(screen.getByText(`${C}.nextWithComments`)).toBeTruthy();
    expect(screen.getByTestId('next-step-action').textContent).toContain(
      `${C}.goToDecision`,
    );
    expect(screen.getAllByTestId('chairperson-comment')).toHaveLength(2);
    expect(screen.getByTestId('open-section')).toBeTruthy();
    expect(screen.getByTestId('chairperson-decision')).toBeTruthy();
    expect(screen.getByTestId('protocol-decision')).toBeTruthy();
  });

  test('without comments it still leads to the decision', () => {
    setup({ stage: 'under_chairman_review' });
    expect(screen.getByText(`${C}.next`)).toBeTruthy();
    expect(screen.queryByTestId('revision-section')).toBeNull();
    expect(screen.getByTestId('chairperson-decision')).toBeTruthy();
  });

  test('after sending it back: their decision, read-only comments, no decision form', () => {
    setup({
      stage: 'revised_resubmission',
      comments: 1,
      decision: 'minor_revision',
    });
    expect(screen.getByTestId('next-step-card').dataset.waiting).toBe('true');
    expect(screen.getByText(`${C}.sentBack`)).toBeTruthy();
    expect(screen.getByTestId('chairperson-decision-made')).toBeTruthy();
    expect(screen.queryByTestId('open-section')).toBeNull();
    expect(screen.queryByTestId('chairperson-decision')).toBeNull();
  });
});
