import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import RevisionRequest from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/submitterReviewSummary/components/RevisionRequest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

// The test setup renders translation keys instead of the English text
const R = 'protocolReview.tabs.review.tabs.reviewSummary.submitter.revision';

vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/ReviewerOverallComment',
  () => ({ default: () => <div data-testid="own-overall-comment" /> }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/ReviewersOverallComments',
  () => ({ default: () => <div data-testid="overall-comments" /> }),
);

const comment = (id: number, tab: string, extra = {}) => ({
  id,
  tab,
  field_name: 'sample_size',
  comment_text: `comment ${id}`,
  comment_by: 'reviewer',
  created_by_fullname: 'Anonymous',
  is_actionable: true,
  is_resolved: false,
  visible_to_submitter: true,
  created_at: '2026-10-20',
  ...extra,
});

function setComments(groups: { tab: string; comments: unknown[] }[]) {
  vi.mocked(useProtocolComments).mockReturnValue([
    groups,
    { isLoading: false },
  ] as never);
}

function Location() {
  return <div data-testid="location">{useLocation().pathname}</div>;
}

const renderIt = (resubmitted = false) =>
  render(
    <TestProvider>
      <MemoryRouter
        initialEntries={['/auth/protocol/screening/12/review-and-approval']}
      >
        <Routes>
          <Route
            path="/auth/protocol/:type/:id/:step"
            element={<RevisionRequest resubmitted={resubmitted} />}
          />
          <Route path="*" element={<Location />} />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );

describe('Revision request (researcher)', () => {
  test('says what to do, with the counts, and shows each section in form order', () => {
    // Given out of order, with one resolved comment that is not shown
    setComments([
      { tab: 'methodology', comments: [comment(3, 'methodology')] },
      {
        tab: 'about',
        comments: [
          comment(1, 'about'),
          comment(2, 'about'),
          comment(9, 'about', { is_resolved: true }),
        ],
      },
    ]);
    renderIt();
    expect(screen.getByTestId('revision-header').textContent).toContain(
      `${R}.message`,
    );
    const sections = screen.getAllByTestId('revision-section');
    expect(sections).toHaveLength(2);
    expect(within(sections[0]).getAllByTestId('revision-comment')).toHaveLength(
      2,
    );
    expect(within(sections[1]).getByText('comment 3')).toBeTruthy();
    expect(screen.queryByText('comment 9')).toBeNull();
    expect(screen.getByTestId('overall-comments')).toBeTruthy();
  });

  test('a section opens its own step of the form', async () => {
    setComments([
      { tab: 'methodology', comments: [comment(3, 'methodology')] },
    ]);
    renderIt();
    await userEvent.click(screen.getByTestId('open-section'));
    expect(screen.getByTestId('location').textContent).toContain('methodology');
  });

  test('without flagged comments it still leads to the form', () => {
    setComments([]);
    renderIt();
    expect(screen.queryByTestId('revision-section')).toBeNull();
    expect(screen.getByText(`${R}.messageNoComments`)).toBeTruthy();
    expect(screen.getByTestId('revise-protocol')).toBeTruthy();
  });

  test('after resubmitting: each comment with the response, read-only', () => {
    const reply = {
      id: 50,
      comment_by: 'submitter',
      comment_text: 'Sample size justified in 3.2',
      created_at: '2026-10-22',
    };
    setComments([
      {
        tab: 'methodology',
        comments: [
          comment(3, 'methodology', { replies: [reply] }),
          comment(4, 'methodology'),
        ],
      },
    ]);
    renderIt(true);
    const header = screen.getByTestId('revision-header');
    expect(header.dataset.resubmitted).toBe('true');
    expect(header.textContent).toContain(`${R}.resubmittedMessage`);
    // Nothing left to do: no way into the form
    expect(screen.queryByTestId('revise-protocol')).toBeNull();
    expect(screen.queryByTestId('open-section')).toBeNull();
    // The researcher's reply is their response; the other comment had none
    expect(screen.getByTestId('own-response').textContent).toContain(
      'Sample size justified in 3.2',
    );
    expect(screen.getAllByTestId('no-response')).toHaveLength(1);
    // Their own overall comment instead of the IRC's
    expect(screen.getByTestId('own-overall-comment')).toBeTruthy();
    expect(screen.queryByTestId('overall-comments')).toBeNull();
  });
});
