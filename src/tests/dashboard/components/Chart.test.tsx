import { TestProvider } from '@/tests/component/TestProvider';
import { TSuperAdminDashboard } from '@/validations/dashboard.validation';
import Chart from '@pages/auth/dashboard/components/chart';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, test, vi } from 'vitest';

// Mock only necessary external dependencies
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: vi.fn(() => ({
    settings: { erc_name: 'Test ERC' },
    updateSettings: vi.fn(),
  })),
}));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('Chart Component', () => {
  const mockChartData: TSuperAdminDashboard = {
    irc: {
      new: 5,
      onboarding: 3,
      renewal: 7,
      total: 15,
    },
    compliance: {
      active: 10,
      pending_approval: 2,
      total_non_compliant: 1,
    },
    members: {
      new: 8,
      total: 50,
    },
    physical_visit: {
      next_sheduled_physical_visit: [],
    },
  };

  const renderComponent = (data: TSuperAdminDashboard = mockChartData) => {
    return render(
      <TestProvider>
        <MemoryRouter>
          <Chart chartData={data} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders chart container with correct test ID', () => {
    renderComponent();
    expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
  });

  test('displays correct IRC statistics', () => {
    renderComponent();
    expect(screen.getByText('5')).toBeInTheDocument(); // new IRCs
    expect(screen.getByText('3')).toBeInTheDocument(); // onboarding
    expect(screen.getByText('7')).toBeInTheDocument(); // renewal
    // expect(screen.getByText('15 IRCs')).toBeInTheDocument(); // total
  });
});
