import { TestProvider } from '@/tests/component/TestProvider';
import { TDashboard } from '@/validations/dashboard.validation';
import MembershipComplianceIssue from '@pages/auth/dashboard/components/dashboardUpdate/components/MembershipComplianceIssue';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

// Mock useNavigate
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

describe('MembershipComplianceIssue', () => {
  const baseData: TDashboard = {
    id: 1,
    name: 'Demo IRC',
    role: 'admin',
    compliance: true,
    renewal_warning: false,
    membership_resigned: false,
    upcoming_physical_visit: {},
    renewal_stage: '',
    under_renewal: false,
  };

  test('renders compliance message for admin', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <MembershipComplianceIssue data={baseData} />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText('Membership Compliance Issue')).toBeInTheDocument();
    expect(
      screen.getByText(/cannot accept new protocol submissions/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Resolve Membership Issues')).toBeInTheDocument();
  });

  // test('renders compliance message for non-admin', () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <MembershipComplianceIssue data={{ ...baseData, role: 'member' }} />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   expect(screen.getByText('Membership Compliance Issue')).toBeInTheDocument();
  //   expect(
  //     screen.getByText(/Demo IRC is active but cannot accept/i),
  //   ).toBeInTheDocument();
  //   expect(
  //     screen.queryByText('Resolve Membership Issues'),
  //   ).not.toBeInTheDocument();
  // });

  test('navigates to membership page on button click for admin', () => {
    const navigate = vi.fn();
    (useNavigate as unknown as Mock).mockReturnValue(navigate);

    render(
      <TestProvider>
        <MemoryRouter>
          <MembershipComplianceIssue data={baseData} />
        </MemoryRouter>
      </TestProvider>,
    );

    screen.getByText('Resolve Membership Issues').click();

    expect(navigate).toHaveBeenCalledWith('/auth/irc/1/membership');
  });
});
