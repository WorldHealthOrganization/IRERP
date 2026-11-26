import { TestProvider } from '@/tests/component/TestProvider';
import SuperAdminAction from '@pages/auth/ircReview/ircSummary/components/superAdminAction';
import { render, screen } from '@testing-library/react';
import { IRCSTATUS } from '@utils/irc.utils';
import { useParams } from 'react-router-dom';
import { describe, expect, test, vi, type Mock } from 'vitest';

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: vi.fn(),
}));

vi.mock('@hooks/useIrc', () => ({
  default: vi.fn(),
}));

vi.mock('@utils/irc.utils', () => ({
  getIrcStatus: vi.fn(),
  IRCSTATUS: {
    PENDING_APPROVAL: 'PENDING_APPROVAL',
    REJECTED: 'REJECTED',
    INACTIVE: 'INACTIVE',
    ACTIVE: 'ACTIVE',
  },
}));
// Mock components
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/reviewStatus/components/deactivateStatus',
  () => ({
    default: () => <div>DeactivateStatus</div>,
  }),
);
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/reviewStatus/components/rejectedStatus',
  () => ({
    default: () => <div>RejectedStatus</div>,
  }),
);
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/skeleton/ircApplicationActionSkeleton',
  () => ({
    default: () => <div>LoadingSkeleton</div>,
  }),
);
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/superAdminAction/components/active',
  () => ({
    default: () => <div>ActiveIrc</div>,
  }),
);
vi.mock('./components/pendingApproval', () => ({
  default: () => <div>PendingApprovalIrc</div>,
}));

describe('SuperAdminAction', async () => {
  const mockUseIrc = (await import('@hooks/useIrc')).default as unknown as Mock;
  const mockGetIrcStatus = vi.mocked(
    await import('@utils/irc.utils'),
  ).getIrcStatus;

  beforeEach(() => {
    (useParams as unknown as Mock).mockReturnValue({ id: '123' });
  });

  test('shows loading skeleton when loading', () => {
    mockUseIrc.mockReturnValue({ isLoading: true });
    render(
      <TestProvider>
        <SuperAdminAction />
      </TestProvider>,
    );
    expect(screen.getByText('LoadingSkeleton')).toBeInTheDocument();
  });

  test('renders RejectedStatus when status is REJECTED', () => {
    mockUseIrc.mockReturnValue({ isLoading: false, data: { data: {} } });
    mockGetIrcStatus.mockReturnValue(IRCSTATUS.REJECTED);
    render(
      <TestProvider>
        <SuperAdminAction />
      </TestProvider>,
    );
    expect(screen.getByText('RejectedStatus')).toBeInTheDocument();
  });

  test('renders DeactivateStatus when status is INACTIVE', () => {
    mockUseIrc.mockReturnValue({ isLoading: false, data: { data: {} } });
    mockGetIrcStatus.mockReturnValue(IRCSTATUS.INACTIVE);
    render(<SuperAdminAction />);
    expect(screen.getByText('DeactivateStatus')).toBeInTheDocument();
  });

  test('renders ActiveIrc for other statuses', () => {
    mockUseIrc.mockReturnValue({ isLoading: false, data: { data: {} } });
    mockGetIrcStatus.mockReturnValue(IRCSTATUS.ACTIVE);
    render(
      <TestProvider>
        <SuperAdminAction />
      </TestProvider>,
    );
    expect(screen.getByText('ActiveIrc')).toBeInTheDocument();
  });
});
