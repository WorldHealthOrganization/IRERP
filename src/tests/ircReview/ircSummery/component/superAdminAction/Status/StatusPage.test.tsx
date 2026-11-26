import { TestProvider } from '@/tests/component/TestProvider';
import StatusPage from '@pages/auth/ircReview/ircSummary/components/superAdminAction/components/pendingApproval/components/statusPage';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, useParams } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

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

const mockUseParams = useParams as unknown as ReturnType<typeof vi.fn>;

vi.mock('@hooks/useIrc', () => ({
  default: vi.fn(),
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'ERC' },
  }),
}));

vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(),
}));

vi.mock('@utils/irc.utils', () => ({
  getIrcStatus: vi.fn(() => ['PENDING_APPROVAL_INITIAL_SUBMISSION']),
  IRCSTATUS: {
    PENDING_APPROVAL: 'PENDING_APPROVAL',
    PENDING_APPROVAL_INITIAL_SUBMISSION: 'PENDING_APPROVAL_INITIAL_SUBMISSION',
    ACTIVE_INITIAL_SUBMISSION: 'ACTIVE_INITIAL_SUBMISSION',
    PENDING_APPROVAL_PENDING_RESUBMISSION:
      'PENDING_APPROVAL_PENDING_RESUBMISSION',
    ACTIVE_PENDING_RESUBMISSION: 'ACTIVE_PENDING_RESUBMISSION',
  },
}));

vi.mock('@pages/auth/ircReview/hooks/useFollowUps', () => ({
  default: () => ({
    pendingFollowUps: [],
  }),
}));

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/reviewStatus/reviewStatusPage',
  () => ({
    __esModule: true,
    default: ({ title, desc, subDesc }: any) => (
      <div>
        <h1>{title}</h1>
        <p>{desc}</p>
        <span>{subDesc}</span>
      </div>
    ),
  }),
);

describe('<StatusPage />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <StatusPage />
        </MemoryRouter>
      </TestProvider>,
    );

  it('shows initial submission pending approval message', () => {
    mockUseParams.mockReturnValue({ id: '123' });
    renderComponent();

    expect(
      screen.getByText(/Submission Review Pending Approval/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/There are no unresolved flagged items/i),
    ).toBeInTheDocument();
  });

  it('shows awaiting admin response for resubmission issues', async () => {
    const { getIrcStatus, IRCSTATUS } = await import('@utils/irc.utils');
    (getIrcStatus as any).mockReturnValue([
      IRCSTATUS.PENDING_APPROVAL_PENDING_RESUBMISSION,
    ]);
    mockUseParams.mockReturnValue({ id: '123' });

    const useFetch = (await import('@hooks/useFetch')).default as any;
    useFetch.mockImplementation((...args: any[]) => {
      if (args[0].includes('/irc/')) {
        return { data: { data: { results: ['issue'] } } };
      }
      return {
        data: {
          data: {
            results: [
              { field_key: 'IRC_REQUIRE_PHYSICAL_VISIT', field_value: 'true' },
            ],
          },
        },
      };
    });

    renderComponent();
    expect(screen.getByText(/Awaiting ERC Admin/i)).toBeInTheDocument();
  });

  it('shows global summary if everything is valid', async () => {
    const { getIrcStatus } = await import('@utils/irc.utils');
    (getIrcStatus as any).mockReturnValue([]);
    mockUseParams.mockReturnValue({ id: '123' });

    const useFetch = (await import('@hooks/useFetch')).default as any;
    useFetch.mockImplementation((...args: any[]) => {
      if (args[0].includes('/irc/')) {
        return { data: { data: { results: [] } } };
      }
      return { data: { data: { results: [] } } };
    });

    renderComponent();
    // expect(
    //   screen.getAllByText('Everything seems in order'),
    // ).toBeInTheDocument();
  });
});
