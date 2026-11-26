import { TestProvider } from '@/tests/component/TestProvider';
import RelativeDate from '@components/RelativeDate';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import EmptyState from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/EmptyState';
import FlaggedComments from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/flaggedComments';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => cleanup());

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
// The list itself is covered elsewhere; here only which sections it is given
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/CommentList',
  () => ({
    default: ({ data }: { data: { tab: string }[] }) => (
      <div data-testid="comment-list">{data.map((d) => d.tab).join(',')}</div>
    ),
    useCommentTabTitle: () => (tab: string) => tab,
  }),
);

const renderIt = (node: ReactNode) =>
  render(
    <TestProvider>
      <MemoryRouter>{node}</MemoryRouter>
    </TestProvider>,
  );

describe('Relative dates', () => {
  test('reads relative with the exact date kept for the tooltip', () => {
    const inThreeDays = new Date(Date.now() + 3 * 86400000);
    renderIt(<RelativeDate date={inThreeDays} prefix="due" />);
    expect(screen.getByTestId('relative-date').textContent).toBe(
      'due in 3 days',
    );
  });

  test('shows a dash without a date', () => {
    renderIt(<RelativeDate date={null} />);
    expect(screen.getByText('-')).toBeTruthy();
  });
});

describe('Empty state', () => {
  test('shows the message instead of blank space', () => {
    renderIt(<EmptyState title="Nothing here" description="All done" />);
    expect(screen.getByTestId('empty-state').textContent).toContain(
      'Nothing here',
    );
  });
});

describe('Flagged comment filters', () => {
  test('one tag per form section filters the list', async () => {
    const comment = (id: number) => ({ id, is_resolved: false });
    vi.mocked(useProtocolComments).mockReturnValue([
      [
        { tab: 'methodology', comments: [comment(1)] },
        { tab: 'documents', comments: [comment(2), comment(3)] },
      ],
      { isLoading: false },
    ] as never);
    vi.mocked(useReviewSummary).mockReturnValue({
      isSecretaryRole: true,
      status: 'under_review',
      stage: 'initial_submission',
      protocol: { permissions: { can_comment: true } },
    } as never);
    renderIt(<FlaggedComments withHeader={false} />);

    const filters = screen.getByTestId('flagged-comment-filters');
    expect(filters.textContent).toContain('3'); // all comments
    expect(screen.getByTestId('comment-list').textContent).toBe(
      'methodology,documents',
    );
    await userEvent.click(screen.getByText(/^documents/));
    expect(screen.getByTestId('comment-list').textContent).toBe('documents');
  });
});
