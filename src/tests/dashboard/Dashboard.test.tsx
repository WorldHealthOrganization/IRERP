import Dashboard from '@pages/auth/dashboard';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
vi.mock('@hooks/useFetch', () => ({ default: vi.fn() }));
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: vi.fn(),
}));
vi.mock('@hooks/useUserQuery', () => ({
  useUserQuery: vi.fn(),
}));

// Mock child components
vi.mock('@pages/auth/dashboard/components/chart', () => ({
  default: (props: any) => (
    <div data-testid={props['data-testid'] || 'mock-chart'}>Mock Chart</div>
  ),
}));
vi.mock('@pages/auth/dashboard/components/detailBox', () => ({
  default: (props: any) => (
    <div data-testid={props['data-testid'] || 'mock-detailbox'}>
      Mock DetailBox
    </div>
  ),
}));
vi.mock('@pages/auth/dashboard/components/dashboardUpdate', () => ({
  default: (props: any) => (
    <div data-testid={props['data-testid'] || 'mock-dashboard-update'}>
      Mock DashboardUpdate
    </div>
  ),
}));
describe('Dashboard Component', async () => {
  const mockUseFetch = (await import('@hooks/useFetch'))
    .default as unknown as Mock;
  const mockUsePlatformSettings = (await import('@hooks/useAppSettings'))
    .usePlatformSettings as unknown as Mock;
  const mockUseUserQuery = (await import('@hooks/useUserQuery'))
    .useUserQuery as unknown as Mock;

  const renderDashboard = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUsePlatformSettings.mockReturnValue({
      settings: { erc_name: 'Test ERC' },
      updateSettings: vi.fn(),
    });
  });

  describe('When user is Super Admin', () => {
    const superAdminData = {
      data: {
        data: {
          compliance: {
            active: 10,
            pending_approval: 5,
            total_non_compliant: 2,
          },
          irc: { new: 3, onboarding: 2, renewal: 4, total: 9 },
          members: { new: 15, total: 120 },
          physical_visit: { next_sheduled_physical_visit: [] },
        },
      },
    };

    beforeEach(() => {
      mockUseUserQuery.mockReturnValue({
        data: { data: { is_superuser: true } },
      });

      mockUseFetch.mockReturnValue({
        data: superAdminData,
        loading: false,
        error: null,
        fetchData: vi.fn(),
      });
    });

    test('renders super admin dashboard with tabs, chart, and detailbox', async () => {
      renderDashboard();

      await waitFor(() => {
        expect(
          screen.getByText('IRCs Oversight & Compliance'),
        ).toBeInTheDocument();
        expect(screen.getByTestId('super-admin-dashboard')).toBeInTheDocument();
        expect(screen.getByTestId('dashboard-chart')).toBeInTheDocument();
        expect(screen.getByTestId('dashboard-detailbox')).toBeInTheDocument();
      });
    });
  });

  describe('When user is NOT Super Admin', () => {
    beforeEach(() => {
      mockUseUserQuery.mockReturnValue({
        data: { data: { is_superuser: false } },
      });

      mockUseFetch.mockReturnValue({
        data: { data: [] },
        loading: false,
        error: null,
        fetchData: vi.fn(),
      });
    });

    test('renders DashboardUpdate for regular user', async () => {
      renderDashboard();

      await waitFor(() => {
        expect(screen.getByTestId('dashboard-update')).toBeInTheDocument();
      });
    });
  });
});
