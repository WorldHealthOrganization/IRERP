import { render, screen } from '@testing-library/react';
import { Mock, vi } from 'vitest';

// Mock react-router-dom hooks
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: '123' }),
    useNavigate: () => vi.fn(),
  };
});

// Mock useIrc and useFollowUps hooks
vi.mock('@hooks/useIrc', () => ({
  __esModule: true,
  default: vi.fn(),
}));

vi.mock('@pages/auth/ircReview/hooks/useFollowUps', () => ({
  __esModule: true,
  default: vi.fn(),
}));

// Mock child components
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/superAdminAction/components/pendingApproval/components/statusPage',
  () => ({
    __esModule: true,
    default: () => <div data-testid="status-page" />,
  }),
);

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followup/FollowUpReviewUpdate',
  () => ({
    __esModule: true,
    default: () => <div data-testid="followup-review-update" />,
  }),
);

vi.mock('@pages/auth/ircReview/ircSummary/components/followup', () => ({
  __esModule: true,
  default: () => <div data-testid="followup" />,
}));

import { TestProvider } from '@/tests/component/TestProvider';
import useIrc from '@hooks/useIrc';
import useFollowUps from '@pages/auth/ircReview/hooks/useFollowUps';
import ActiveIrc from '@pages/auth/ircReview/ircSummary/components/superAdminAction/components/active';

const noFollowUps = {
  fixedFollowUps: [],
  pendingFollowUps: [],
  allFollowUps: [],
};

const renderActiveIrc = () =>
  render(
    <TestProvider>
      <ActiveIrc />
    </TestProvider>,
  );

describe('ActiveIrc component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useFollowUps as unknown as Mock).mockReturnValue(noFollowUps);
  });

  it('shows the approved status when there are no follow-ups and no renewal', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: { data: { under_renewal: false } },
    });

    renderActiveIrc();

    expect(screen.getByText('IRC Approved')).toBeInTheDocument();
    expect(
      screen.queryByTestId('followup-review-update'),
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId('status-page')).not.toBeInTheDocument();
    expect(screen.queryByTestId('followup')).not.toBeInTheDocument();
  });

  it('shows the scheduled-deactivation status', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: { data: { scheduled_for_deactivation: true } },
    });

    renderActiveIrc();

    expect(
      screen.getByText('IRC Scheduled for Deactivation'),
    ).toBeInTheDocument();
  });

  it('shows follow-ups and the status page while under renewal', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: { data: { under_renewal: true } },
    });

    renderActiveIrc();

    expect(screen.getByTestId('followup')).toBeInTheDocument();
    expect(screen.getByTestId('status-page')).toBeInTheDocument();
    expect(screen.queryByText('IRC Approved')).not.toBeInTheDocument();
  });
});
