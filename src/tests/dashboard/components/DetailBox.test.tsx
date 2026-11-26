import { TestProvider } from '@/tests/component/TestProvider';
import { TSuperAdminDashboard } from '@/validations/dashboard.validation';
import DetailBox from '@pages/auth/dashboard/components/detailBox';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, test, vi } from 'vitest';

// Mock dependencies
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: vi.fn(() => ({
    settings: { erc_name: 'Test ERC' },
    updateSettings: vi.fn(),
  })),
}));

vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    useMantineTheme: () => ({
      radius: { md: '8px' },
    }),
  };
});

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconChartHistogram: () => <span>IconChartHistogram</span>,
  IconChevronDown: () => <span>IconChevronDown</span>,
}));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('DetailBox Component', () => {
  const mockData: TSuperAdminDashboard = {
    compliance: {
      active: 12,
      pending_approval: 5,
      total_non_compliant: 3,
    },
    members: {
      new: 8,
      total: 42,
    },
    physical_visit: {
      next_sheduled_physical_visit: [
        {
          id: 1,
          irc: 'irc-1',
          irc_name: 'Test IRC 1',
          scheduled_date: new Date(Date.now() + 86400000),
          created_by_name: 'Admin',
          description: 'Annual visit',
          status: 'scheduled',
        },
      ],
    },
    // Include other required fields
    irc: {
      new: 0,
      onboarding: 0,
      renewal: 0,
      total: 0,
    },
  };

  const renderComponent = (data: TSuperAdminDashboard = mockData) => {
    return render(
      <TestProvider>
        <MemoryRouter>
          <DetailBox complianceData={data} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders with correct test ID', () => {
    renderComponent();
    expect(screen.getByTestId('mock-detail-box')).toBeInTheDocument();
  });

  test('displays non-compliance pending approval data', () => {
    renderComponent();
    expect(screen.getByText('5')).toBeInTheDocument(); // pending_approval value
    expect(
      screen.getByText(/dashboard\.detailBox\.nonCompliancePending\.title/i),
    ).toBeInTheDocument();
  });

  test('displays active non-compliance data', () => {
    renderComponent();
    expect(screen.getByText('12')).toBeInTheDocument(); // active value
    expect(
      screen.getByText(/dashboard\.detailBox\.nonComplianceActive\.title/i),
    ).toBeInTheDocument();
  });

  test('displays new members data', () => {
    renderComponent();
    expect(screen.getByText('8')).toBeInTheDocument(); // new members value
    expect(
      screen.getByText(/dashboard\.detailBox\.member\.title/i),
    ).toBeInTheDocument();
  });

  test('shows scheduled physical visits when available', () => {
    renderComponent();
    expect(screen.getByText('Test IRC 1')).toBeInTheDocument();
    expect(
      screen.getByText(/dashboard\.detailBox\.physicalVisit\.title/i),
    ).toBeInTheDocument();
  });

  test('shows empty state when no physical visits scheduled', () => {
    const noVisitsData = {
      ...mockData,
      physical_visit: {
        next_sheduled_physical_visit: [],
      },
    };
    renderComponent(noVisitsData);
    expect(screen.getByText('Nothing Scheduled')).toBeInTheDocument();
    expect(
      screen.getByText('No physical visits have been logged for this IRC yet.'),
    ).toBeInTheDocument();
  });
});
