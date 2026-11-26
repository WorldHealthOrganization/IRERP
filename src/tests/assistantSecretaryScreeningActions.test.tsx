import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import ScreeningAssistantSecretaryProtocolActions from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/screeningReviewSummary/components/assistantSecretaryProtocolActions';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('@pages/auth/protocolReview/hooks/useProtocolActiveReview', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolComments', () => ({
  default: vi.fn(),
}));
// Whether the assistant may complete the screening is covered with the button itself
vi.mock(
  '@pages/auth/protocolReview/components/protocolActions/components/CompleteScreeningButton',
  () => ({ default: () => <button data-testid="complete-screening" /> }),
);

const mockActiveReview = vi.mocked(useProtocolActiveReview);
const mockComments = vi.mocked(useProtocolComments);

function mockHooks({
  ownComments,
  flaggedComments,
  reviewStatus = 'assigned',
}: {
  ownComments: unknown[];
  flaggedComments: unknown[];
  reviewStatus?: string;
}) {
  mockActiveReview.mockReturnValue([
    { status: reviewStatus } as never,
    {} as never,
  ]);
  const grouped = (comments: unknown[]) =>
    comments.length ? [{ tab: 'methodology', comments }] : [];
  mockComments.mockImplementation(((
    _id: unknown,
    opts?: { filters?: string },
  ) =>
    opts?.filters === 'is_actionable=true'
      ? [grouped(flaggedComments), { isLoading: false }]
      : [grouped(ownComments), { isLoading: false }]) as never);
}

function renderComponent() {
  return render(
    <TestProvider>
      <MemoryRouter>
        <ScreeningAssistantSecretaryProtocolActions />
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Assistant secretary screening actions', () => {
  beforeEach(() => vi.clearAllMocks());

  test('with flagged comments: forward to the lead secretary, or send for revision', () => {
    mockHooks({
      ownComments: [{ id: 1 }],
      flaggedComments: [{ id: 1, is_resolved: false }],
    });
    renderComponent();
    expect(screen.getByTestId('forward-to-lead')).toBeTruthy();
    expect(screen.getByTestId('send-for-revision')).toBeTruthy();
    expect(screen.queryByTestId('complete-screening')).toBeNull();
  });

  test('without flagged comments: complete the screening, or forward to the lead secretary', () => {
    mockHooks({ ownComments: [], flaggedComments: [] });
    renderComponent();
    expect(screen.getByTestId('complete-screening')).toBeTruthy();
    expect(screen.getByTestId('forward-to-lead')).toBeTruthy();
    expect(screen.queryByTestId('send-for-revision')).toBeNull();
  });

  test('resolved flagged comments count as none', () => {
    mockHooks({
      ownComments: [],
      flaggedComments: [{ id: 1, is_resolved: true }],
    });
    renderComponent();
    expect(screen.getByTestId('complete-screening')).toBeTruthy();
    expect(screen.queryByTestId('send-for-revision')).toBeNull();
  });

  test('shows nothing once the assistant has completed their review', () => {
    mockHooks({
      ownComments: [{ id: 1 }],
      flaggedComments: [{ id: 1, is_resolved: false }],
      reviewStatus: 'completed',
    });
    renderComponent();
    expect(screen.queryAllByRole('button').length).toBe(0);
  });
});
