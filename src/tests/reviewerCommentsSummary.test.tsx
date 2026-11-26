import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import ReviewerCommentsSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/reviewerReviewSummary/components/ReviewerCommentsSummary';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

// The test setup renders translation keys instead of the English text
const R = 'protocolReview.tabs.review.tabs.reviewSummary.reviewer.summary';

vi.mock('@pages/auth/protocolReview/hooks/useProtocolActiveReview', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/ReviewerOverallComment',
  () => ({ default: () => <div data-testid="overall-comment" /> }),
);

const comment = (id: number, tab: string, extra = {}) => ({
  id,
  tab,
  field_name: 'sample_size',
  comment_text: `comment ${id}`,
  comment_by: 'reviewer',
  is_resolved: false,
  created_at: '2026-10-20',
  ...extra,
});

function Location() {
  return <div data-testid="location">{useLocation().pathname}</div>;
}

function setup(status: 'assigned' | 'completed') {
  vi.mocked(useProtocolActiveReview).mockReturnValue([
    {
      status,
      reviewer_decision: status === 'completed' ? 'minor_revision' : null,
      review_submitted_date: '2026-10-25',
    },
  ] as never);
  vi.mocked(useProtocolComments).mockReturnValue([
    [
      { tab: 'methodology', comments: [comment(3, 'methodology')] },
      {
        tab: 'about',
        comments: [
          comment(1, 'about'),
          comment(2, 'about', { is_resolved: true }),
        ],
      },
    ],
    { isLoading: false },
  ] as never);
  render(
    <TestProvider>
      <MemoryRouter
        initialEntries={['/auth/protocol/review/12/review-and-approval']}
      >
        <Routes>
          <Route
            path="/auth/protocol/:type/:id/:step"
            element={
              <>
                <ReviewerCommentsSummary
                  assignment={<div data-testid="assignment" />}
                />
                <Location />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Reviewer summary with comments', () => {
  test('while reviewing: the next step, the assignment, and comments by section in form order', () => {
    setup('assigned');
    expect(screen.getByText(`${R}.next`)).toBeTruthy();
    expect(screen.getByTestId('next-step-action').textContent).toContain(
      `${R}.submit`,
    );
    expect(screen.getByTestId('assignment')).toBeTruthy();
    const sections = screen.getAllByTestId('revision-section');
    expect(sections).toHaveLength(2);
    // "About" comes before "Methodology" in the form
    expect(within(sections[0]).getAllByTestId('reviewer-comment')).toHaveLength(
      2,
    );
    expect(
      screen.getByText(
        'protocolReview.tabs.review.tabs.reviewSummary.workflow.commentResolved',
      ),
    ).toBeTruthy();
    expect(screen.queryByTestId('reviewer-decision')).toBeNull();
  });

  test('a section opens that step of the protocol', async () => {
    setup('assigned');
    await userEvent.click(screen.getAllByTestId('open-section')[1]);
    expect(screen.getByTestId('location').textContent).toBe(
      '/auth/protocol/review/12/methodology',
    );
  });

  test('once submitted: the decision and overall comment, read-only comments', () => {
    setup('completed');
    expect(screen.getByTestId('next-step-card').dataset.waiting).toBe('true');
    expect(screen.getByTestId('reviewer-decision')).toBeTruthy();
    expect(screen.getByTestId('overall-comment')).toBeTruthy();
    expect(screen.queryByTestId('open-section')).toBeNull();
    expect(screen.queryByTestId('continue-reviewing')).toBeNull();
  });
});
