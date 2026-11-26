import { TestProvider } from '@/tests/component/TestProvider';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { handleOpenRejectProtocolModal } from '@pages/auth/protocolReview/reviewPages/components/protocolStatus/reviewProtocolApplication/components/RejectProtocolModal';
import { handleOpenReassignReviewerModal } from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolReviewers/components/ReassignReviewerModal';
import ReviewerStatusList from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/workflow/ReviewerStatusList';
import useReviewSummary from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewSummary';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, test, vi } from 'vitest';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

vi.mock('@pages/auth/protocolReview/hooks/useIsLeadSecretary', () => ({
  default: () => true,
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
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/hooks/useReviewerAssignmentLock',
  () => ({ default: () => ({ locked: false, reason: '' }) }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/components/protocolStatus/reviewProtocolApplication/components/RejectProtocolModal',
  () => ({ handleOpenRejectProtocolModal: vi.fn() }),
);
vi.mock(
  '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolReviewers/components/ReassignReviewerModal',
  () => ({ handleOpenReassignReviewerModal: vi.fn() }),
);

const REVIEWING = {
  id: 1,
  reviewer_name: 'Sita Reviewer',
  reviewer_role: 'reviewer',
  reviewer_status: 'accepted',
  status: 'assigned',
};
const COMPLETED = {
  id: 2,
  reviewer_name: 'Ram Reviewer',
  reviewer_role: 'reviewer',
  reviewer_status: 'accepted',
  status: 'completed',
  can_submit_resubmission_review: true,
};

function renderList({
  isLead = true,
  readOnly = false,
}: { isLead?: boolean; readOnly?: boolean } = {}) {
  vi.mocked(useProtocolReviewUtils).mockReturnValue({
    stage: 'initial_submission',
    isPureSecretaryRole: isLead,
  } as never);
  vi.mocked(useReviewSummary).mockReturnValue({
    stage: 'initial_submission',
    isAdminSecretaryRole: isLead,
  } as never);
  vi.mocked(useProtocolReviewer).mockReturnValue([
    [REVIEWING, COMPLETED],
    { isLoading: false },
  ] as never);
  render(
    <TestProvider>
      <MemoryRouter>
        <ReviewerStatusList readOnly={readOnly} />
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Reviewers in the review summary', () => {
  test('the lead unassigns a reviewer from the list', async () => {
    renderList();
    const [unassign] = screen.getAllByRole('button', { name: /Unassign/ });
    await userEvent.setup().click(unassign);
    expect(handleOpenRejectProtocolModal).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1 }),
      true,
    );
  });

  test('the lead reassigns a reviewer who completed the review', async () => {
    renderList();
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: /Reassign/ }));
    expect(handleOpenReassignReviewerModal).toHaveBeenCalledWith(
      expect.objectContaining({ id: 2 }),
    );
  });

  test('no actions for others or in a read-only round', () => {
    renderList({ isLead: false });
    expect(screen.queryByRole('button', { name: /Reassign/ })).toBeNull();
    cleanup();
    renderList({ readOnly: true });
    expect(screen.queryByRole('button', { name: /Reassign/ })).toBeNull();
  });
});
