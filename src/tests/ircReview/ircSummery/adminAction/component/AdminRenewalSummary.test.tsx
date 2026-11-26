import { TestProvider } from '@/tests/component/TestProvider';
import AdminRenewalSummaryComponent from '@pages/auth/ircReview/ircSummary/components/adminAction/components/active/renewal';
import { render, screen } from '@testing-library/react';
import * as redux from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, it, vi } from 'vitest';

// Mock hooks
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({ settings: { erc_name: 'MockERC' } }),
}));

// Mock utilities
vi.mock('@/utils/irc.utils', () => ({
  getIrcStatus: () => 'ACTIVE_INITIAL_SUBMISSION',
  IRCSTATUS: {
    ACTIVE_INITIAL_SUBMISSION: 'ACTIVE_INITIAL_SUBMISSION',
    ACTIVE_REVISED_SUBMISSION: 'ACTIVE_REVISED_SUBMISSION',
  },
}));

// Mock components - return React components directly
vi.mock('@pages/auth/ircReview/ircSummary/components/followup', () => ({
  default: () => <div>Followup Component</div>,
}));

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/reviewStatus/reviewStatusPage',
  () => ({
    default: (props: any) => (
      <div>ReviewStatusPage Component - {props.title}</div>
    ),
  }),
);

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/adminAction/components/active/renewal/components/ircRenewalStatus',
  () => ({
    default: () => <div>IrcRenewalStatus Component</div>,
  }),
);

// Mock redux
vi.mock('react-redux', async (importOriginal) => {
  const actual = (await importOriginal<
    typeof import('react-redux')
  >()) as typeof import('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
  };
});

const mockUseSelector = redux.useSelector as unknown as ReturnType<
  typeof vi.fn
>;

describe('Admin renewal summary component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <AdminRenewalSummaryComponent />
        </MemoryRouter>
      </TestProvider>,
    );

  it('renders IrcRenewalStatus if under_renewal and currentRenewal is draft', () => {
    mockUseSelector.mockImplementation((selector) =>
      selector({
        renewal: { currentRenewal: { status: 'draft' } },
        irc: { myIrc: { under_renewal: true } },
      }),
    );

    renderComponent();
    expect(screen.getByText(/IrcRenewalStatus Component/i)).toBeInTheDocument();
  });

  it('renders ReviewStatusPage if status is pending and submitted', () => {
    mockUseSelector.mockImplementation((selector) =>
      selector({
        renewal: { currentRenewal: { status: 'pending' } },
        irc: { myIrc: { under_renewal: true } },
      }),
    );

    renderComponent();
    expect(screen.getByText(/ReviewStatusPage Component/i)).toBeInTheDocument();
  });

  it('renders Followup if status is pending', () => {
    mockUseSelector.mockImplementation((selector) =>
      selector({
        renewal: { currentRenewal: { status: 'pending' } },
        irc: { myIrc: { under_renewal: false } },
      }),
    );

    renderComponent();
    expect(screen.getByText(/Followup Component/i)).toBeInTheDocument();
  });

  it('renders nothing when irrelevant status and not under renewal', () => {
    mockUseSelector.mockImplementation((selector) =>
      selector({
        renewal: { currentRenewal: { status: 'approved' } },
        irc: { myIrc: { under_renewal: false } },
      }),
    );

    renderComponent();
    expect(screen.queryByText(/Followup Component/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/ReviewStatusPage Component/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/IrcRenewalStatus Component/i),
    ).not.toBeInTheDocument();
  });
});
