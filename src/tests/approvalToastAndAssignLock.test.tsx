import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import ProtocolApproveModal from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolDecision/components/ProtocolApproveModal';
import ReviewerStatusList from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/workflow/ReviewerStatusList';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => {
  cleanup();
  showToast.mockClear();
  openModal.mockClear();
});

const showToast = vi.hoisted(() => vi.fn());
const openModal = vi.hoisted(() => vi.fn());
vi.mock('@pages/auth/protocolReview/hooks/useIsLeadSecretary', () => ({
  default: () => true,
}));
vi.mock('@mantine/notifications', async (original) => ({
  ...(await original<typeof import('@mantine/notifications')>()),
  notifications: { show: showToast },
}));
// The approval request succeeds straight away
vi.mock('@hooks/useFetch', () => ({
  default: () => ({
    mutate: (_data: unknown, options: { onSuccess: () => void }) =>
      options.onSuccess(),
  }),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewer', () => ({
  default: vi.fn(),
}));
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary',
  () => ({ default: vi.fn() }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/components/assignReviewer/modals/AssignReviewerModal',
  () => ({ handleAssignReviewerModal: openModal }),
);

function renderIt(node: ReactNode) {
  render(
    <TestProvider>
      <MemoryRouter>{node}</MemoryRouter>
    </TestProvider>,
  );
}

describe('Approving a protocol', () => {
  test('shows a success toast', async () => {
    vi.mocked(useProtocolReviewUtils).mockReturnValue({
      protocolReviewRoute: '/protocol/1/summary',
    } as never);
    vi.mocked(useReviewSummary).mockReturnValue({
      isProtocolReviewingByLS: false,
    } as never);
    renderIt(<ProtocolApproveModal />);
    await userEvent.click(
      screen.getByRole('button', {
        name: /approveModal.submitButtonLabel|Confirm/,
      }),
    );
    expect(showToast).toHaveBeenCalledTimes(1);
    expect(showToast.mock.calls[0][0]).toMatchObject({ color: 'green' });
  });
});

describe('Assign reviewer after approval', () => {
  function setup(status: string) {
    vi.mocked(useProtocolReviewUtils).mockReturnValue({
      status,
      stage: 'initial_submission',
      isPureSecretaryRole: true,
    } as never);
    vi.mocked(useProtocolReviewer).mockReturnValue([
      [],
      { isLoading: false },
    ] as never);
    renderIt(<ReviewerStatusList />);
  }

  test('is disabled once the protocol is approved', async () => {
    setup('approved');
    const button = screen.getByTestId('assign-reviewer');
    expect(button.hasAttribute('data-disabled')).toBe(true);
    await userEvent.click(button);
    expect(openModal).not.toHaveBeenCalled();
  });

  test('works while the protocol is under review', async () => {
    setup('under_review');
    const button = screen.getByTestId('assign-reviewer');
    expect(button.hasAttribute('data-disabled')).toBe(false);
    await userEvent.click(button);
    expect(openModal).toHaveBeenCalledTimes(1);
  });
});
