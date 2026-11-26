// tests/pages/AdminAction.test.tsx

import { render, screen } from '@testing-library/react';
import { MemoryRouter, useParams } from 'react-router-dom';
import { vi } from 'vitest';

// 1. Mocks
vi.mock('@hooks/useIrc', () => ({
  default: vi.fn(),
}));
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: vi.fn(),
  };
});
vi.mock('@utils/irc.utils', () => ({
  getIrcStatus: vi.fn(),
  IRCSTATUS: {
    PENDING_APPROVAL: 'pending_approval',
    REJECTED: 'rejected',
    INACTIVE: 'inactive',
    ACTIVE: 'active',
  },
}));
// Stub subcomponents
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
  '@pages/auth/ircReview/ircSummary/components/adminAction/components/active',
  () => ({
    default: () => <div>AdminActiveSummaryComponent</div>,
  }),
);
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/adminAction/components/pendingApproval',
  () => ({
    default: () => <div>PendingApprovalIrc</div>,
  }),
);

import { TestProvider } from '@/tests/component/TestProvider';
import useIrc from '@hooks/useIrc';
import AdminAction from '@pages/auth/ircReview/ircSummary/components/adminAction';
import { getIrcStatus, IRCSTATUS } from '@utils/irc.utils';

const mockUseIrc = useIrc as unknown as ReturnType<typeof vi.fn>;
const mockGetIrcStatus = getIrcStatus as unknown as ReturnType<typeof vi.fn>;
const mockUseParams = useParams as unknown as ReturnType<typeof vi.fn>;

describe('<AdminAction />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseParams.mockReturnValue({ id: '123' });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <AdminAction />
        </MemoryRouter>
      </TestProvider>,
    );

  it('renders skeleton when loading', () => {
    mockUseIrc.mockReturnValue({ isLoading: true });
    renderComponent();
    expect(screen.getByText('LoadingSkeleton')).toBeInTheDocument();
  });

  it('renders PendingApprovalIrc when status is pending_approval', () => {
    mockUseIrc.mockReturnValue({ isLoading: false, data: { data: {} } });
    mockGetIrcStatus.mockReturnValue([IRCSTATUS.PENDING_APPROVAL]);
    renderComponent();
    expect(screen.getByText('PendingApprovalIrc')).toBeInTheDocument();
  });

  it('renders RejectedStatus when status is rejected', () => {
    mockUseIrc.mockReturnValue({ isLoading: false, data: { data: {} } });
    mockGetIrcStatus.mockReturnValue([IRCSTATUS.REJECTED]);
    renderComponent();
    expect(screen.getByText('RejectedStatus')).toBeInTheDocument();
  });

  it('renders DeactivateStatus when status is inactive', () => {
    mockUseIrc.mockReturnValue({ isLoading: false, data: { data: {} } });
    mockGetIrcStatus.mockReturnValue([IRCSTATUS.INACTIVE]);
    renderComponent();
    expect(screen.getByText('DeactivateStatus')).toBeInTheDocument();
  });

  it('renders AdminActiveSummaryComponent when status is active', () => {
    mockUseIrc.mockReturnValue({ isLoading: false, data: { data: {} } });
    mockGetIrcStatus.mockReturnValue([IRCSTATUS.ACTIVE]);
    renderComponent();
    expect(screen.getByText('AdminActiveSummaryComponent')).toBeInTheDocument();
  });

  it('renders PendingApprovalIrc as fallback if no status matches', () => {
    mockUseIrc.mockReturnValue({ isLoading: false, data: { data: {} } });
    mockGetIrcStatus.mockReturnValue([]);
    renderComponent();
    expect(screen.getByText('PendingApprovalIrc')).toBeInTheDocument();
  });
});
