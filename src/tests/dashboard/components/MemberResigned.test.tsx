import { TestProvider } from '@/tests/component/TestProvider';
import { TDashboard } from '@/validations/dashboard.validation';
import MemberResigned from '@pages/auth/dashboard/components/dashboardUpdate/components/MemberResigned';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock useNavigate
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('MemberResigned', () => {
  const baseData: TDashboard = {
    id: 1,
    name: 'Demo IRC',
    role: 'admin',
    compliance: false,
    renewal_warning: false,
    membership_resigned: true,
    upcoming_physical_visit: {},
    renewal_stage: '',
    under_renewal: false,
  };

  test('renders resignation message', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <MemberResigned data={baseData} />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText('Member Resigned')).toBeInTheDocument();
    expect(
      screen.getByText(/one or more members have recently resigned/i),
    ).toBeInTheDocument();
  });

  test('shows Manage Membership button for admin', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <MemberResigned data={baseData} />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText('Manage Membership')).toBeInTheDocument();
  });

  test('does not show button for non-admin', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <MemberResigned data={{ ...baseData, role: 'member' }} />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.queryByText('Manage Membership')).not.toBeInTheDocument();
  });

  // test('navigates to membership page on button click', async () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <MemberResigned data={baseData} />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   expect(mockNavigate).toHaveBeenCalledWith('/auth/irc/1/membership');
  // });
});
