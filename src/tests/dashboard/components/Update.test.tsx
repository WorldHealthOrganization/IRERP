import { TestProvider } from '@/tests/component/TestProvider';
import useFetch from '@hooks/useFetch';
import DashboardUpdate from '@pages/auth/dashboard/components/dashboardUpdate';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    useMantineTheme: () => ({
      radius: { xl: '12px' },
      colors: {
        red: ['', '', '', '', '', '', '', '#ff0000'],
        orange: ['', '', '', '', '', '', '', '#ffa500'],
        purple: ['', '', '', '', '', '', '', '#800080'],
        gray: ['', '', '', '#cccccc'],
      },
    }),
  };
});

vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(),
}));

vi.mock(
  '@pages/auth/dashboard/components/dashboardUpdate/components/MembershipComplianceIssue',
  () => ({
    default: () => <div>Membership Compliance Issue</div>,
  }),
);
vi.mock(
  '@pages/auth/dashboard/components/dashboardUpdate/components/Renewal',
  () => ({
    default: () => <div>Renewal Warning</div>,
  }),
);
vi.mock(
  '@pages/auth/dashboard/components/dashboardUpdate/components/MemberResigned',
  () => ({
    default: () => <div>Member Resigned</div>,
  }),
);
vi.mock(
  '@pages/auth/dashboard/components/dashboardUpdate/components/UpcomingPhysicalVisit',
  () => ({
    default: () => <div>Upcoming Physical Visit</div>,
  }),
);
vi.mock('@pages/auth/dashboard/globalDashboard/component/allCaughtUp', () => ({
  default: () => <div>All Caught Up</div>,
}));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('DashboardUpdate Component', () => {
  const mockUseFetch = useFetch as unknown as Mock;

  const mockData = [
    {
      name: 'Test IRC',
      role: 'admin',
      compliance: false,
      renewal_warning: true,
      membership_resigned: true,
      upcoming_physical_visit: { id: 1, scheduled_date: '2023-12-31' },
    },
  ];

  test('renders nothing when there are no updates', () => {
    mockUseFetch.mockReturnValueOnce({
      data: { data: { results: [] } },
      loading: false,
      error: null,
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <DashboardUpdate />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(
      screen.queryByTestId('mock-dashboard-update'),
    ).not.toBeInTheDocument();
  });

  test('renders dashboard title', async () => {
    mockUseFetch.mockReturnValueOnce({
      data: { data: { results: mockData } },
      loading: false,
      error: null,
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <DashboardUpdate />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(
      await screen.findByText(/dashboard.update.title/i),
    ).toBeInTheDocument();
  });

  test('displays IRC name and role badge', async () => {
    mockUseFetch.mockReturnValueOnce({
      data: { data: { results: mockData } },
      loading: false,
      error: null,
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <DashboardUpdate />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(await screen.findByText('Test IRC')).toBeInTheDocument();
    expect(await screen.findByText('Admin')).toBeInTheDocument();
  });

  test('shows Membership Compliance Issue card', async () => {
    mockUseFetch.mockReturnValueOnce({
      data: { data: { results: mockData } },
      loading: false,
      error: null,
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <DashboardUpdate />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(
      await screen.findByText('Membership Compliance Issue'),
    ).toBeInTheDocument();
  });

  test('shows Renewal Warning card', async () => {
    mockUseFetch.mockReturnValueOnce({
      data: { data: { results: mockData } },
      loading: false,
      error: null,
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <DashboardUpdate />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(await screen.findByText('Renewal Warning')).toBeInTheDocument();
  });

  test('shows Member Resigned card', async () => {
    mockUseFetch.mockReturnValueOnce({
      data: { data: { results: mockData } },
      loading: false,
      error: null,
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <DashboardUpdate />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(await screen.findByText('Member Resigned')).toBeInTheDocument();
  });

  test('shows Upcoming Physical Visit card', async () => {
    mockUseFetch.mockReturnValueOnce({
      data: { data: { results: mockData } },
      loading: false,
      error: null,
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <DashboardUpdate />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(
      await screen.findByText('Upcoming Physical Visit'),
    ).toBeInTheDocument();
  });

  test('shows "All Caught Up" when no issues', async () => {
    const noIssuesData = [
      {
        ...mockData[0],
        compliance: true,
        renewal_warning: false,
        membership_resigned: false,
        upcoming_physical_visit: {},
      },
    ];

    mockUseFetch.mockReturnValueOnce({
      data: { data: { results: noIssuesData } },
      loading: false,
      error: null,
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <DashboardUpdate />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(await screen.findByText('All Caught Up')).toBeInTheDocument();
  });

  test('renders correct role badges', async () => {
    const roleData = [
      { ...mockData[0], role: 'chairman' },
      { ...mockData[0], role: 'secretary' },
      { ...mockData[0], role: 'member' },
    ];

    mockUseFetch.mockReturnValueOnce({
      data: { data: { results: roleData } },
      loading: false,
      error: null,
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <DashboardUpdate />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(await screen.findByText('Chair')).toBeInTheDocument();
    expect(await screen.findByText('Secretary')).toBeInTheDocument();
    expect(await screen.findByText('Member')).toBeInTheDocument();
  });
});
