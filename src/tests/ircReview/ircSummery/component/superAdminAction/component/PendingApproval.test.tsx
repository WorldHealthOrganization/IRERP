// tests/PendingApprovalIrc.test.tsx

import { TestProvider } from '@/tests/component/TestProvider';
import PendingApprovalIrc from '@pages/auth/ircReview/ircSummary/components/superAdminAction/components/pendingApproval';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, useParams } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('@hooks/useIrc', () => ({
  default: vi.fn(),
}));
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(),
}));
vi.mock('@pages/auth/ircReview/hooks/useFollowUps', () => ({
  default: vi.fn(),
}));

// Mock subcomponents
vi.mock('@pages/auth/ircReview/ircSummary/components/followup', () => ({
  default: () => <div>Followup</div>,
}));
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followup/FollowUpReviewUpdate',
  () => ({
    default: () => <div>FollowUpReviewUpdate</div>,
  }),
);
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/PhysicalVisitMendatory',
  () => ({
    default: () => <div>PhysicalVisitMendatory</div>,
  }),
);
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/reviewStatus/components/physicalVisitStatus',
  () => ({
    default: () => <div>PhysicalVisitStatus</div>,
  }),
);
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/superAdminAction/components/pendingApproval/components/statusPage',
  () => ({
    default: () => <div>StatusPage</div>,
  }),
);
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
const mockUseIrc = (await import('@hooks/useIrc'))
  .default as unknown as ReturnType<typeof vi.fn>;
const mockUseFetch = (await import('@hooks/useFetch'))
  .default as unknown as ReturnType<typeof vi.fn>;
const mockUseFollowUps = (
  await import('@pages/auth/ircReview/hooks/useFollowUps')
).default as unknown as ReturnType<typeof vi.fn>;

describe('<PendingApprovalIrc />', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <PendingApprovalIrc />
        </MemoryRouter>
      </TestProvider>,
    );

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseParams.mockReturnValue({ id: '1' });
  });

  it('renders all components when conditions are met', () => {
    mockUseIrc.mockReturnValue({
      data: {
        data: {
          irc_status: 'pending_approval',
          stage: 'revised_submission',
          under_renewal: true,
          completed_physical_visit: false,
          marked_for_physical_visit: true,
        },
      },
    });

    mockUseFollowUps.mockReturnValue({
      isLoading: false,
      fixedFollowUps: [{ id: 1 }],
      pendingFollowUps: [],
      allFollowUps: [],
    });

    mockUseFetch.mockReturnValue({
      data: {
        data: {
          results: [
            {
              field_key: 'IRC_REQUIRE_PHYSICAL_VISIT',
              field_value: 'true',
            },
          ],
        },
      },
    });

    renderComponent();

    expect(screen.getByText('FollowUpReviewUpdate')).toBeInTheDocument();
    expect(screen.getByText('Followup')).toBeInTheDocument();
    expect(screen.getByText('PhysicalVisitStatus')).toBeInTheDocument();
    expect(screen.getByText('StatusPage')).toBeInTheDocument();
  });

  it('does not render PhysicalVisitMendatory when flag is false', () => {
    mockUseIrc.mockReturnValue({
      data: {
        data: {
          under_renewal: false,
          completed_physical_visit: true,
          marked_for_physical_visit: false,
        },
      },
    });

    mockUseFollowUps.mockReturnValue({
      isLoading: false,
      fixedFollowUps: [],
      pendingFollowUps: [],
      allFollowUps: [],
    });

    mockUseFetch.mockReturnValue({
      data: {
        data: {
          results: [],
        },
      },
    });

    renderComponent();

    expect(
      screen.queryByText('PhysicalVisitMendatory'),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Followup')).toBeInTheDocument();
    expect(screen.queryByText('FollowUpReviewUpdate')).not.toBeInTheDocument();
    expect(screen.queryByText('PhysicalVisitStatus')).not.toBeInTheDocument();
    expect(screen.getByText('StatusPage')).toBeInTheDocument();
  });

  it('does not render StatusPage when followups exist', () => {
    mockUseIrc.mockReturnValue({
      data: {
        data: {
          irc_status: 'pending_approval',
          stage: 'revised_submission',
          under_renewal: true,
          completed_physical_visit: false,
          marked_for_physical_visit: false,
        },
      },
    });

    mockUseFollowUps.mockReturnValue({
      isLoading: false,
      fixedFollowUps: [{ id: 1 }],
      pendingFollowUps: [{ id: 2 }],
      allFollowUps: [{ id: 1 }, { id: 2 }],
    });

    mockUseFetch.mockReturnValue({
      data: {
        data: {
          results: [
            {
              field_key: 'IRC_REQUIRE_PHYSICAL_VISIT',
              field_value: 'false',
            },
          ],
        },
      },
    });

    renderComponent();

    expect(screen.getByText('FollowUpReviewUpdate')).toBeInTheDocument();
    expect(screen.queryByText('StatusPage')).not.toBeInTheDocument();
  });
});
