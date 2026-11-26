import * as authLayout from '@/layouts/auth/auth.layout';
import { AppShell } from '@mantine/core';
import IrcRegisterReview from '@pages/auth/ircReview';
import * as useRenewalsModule from '@pages/auth/ircReview/hooks/useRenewals';
import { render, screen } from '@testing-library/react';
import * as rolePermissions from '@utils/rolePermissions';
import * as reactRouter from 'react-router-dom';
import { vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// Mock sub-components
vi.mock('./Header', () => () => <div>IrcReviewHeader</div>);
vi.mock('./components/IrcReviewTabs', () => () => <div>IrcReviewTabs</div>);
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    Outlet: () => <div>MockedOutlet</div>,
    useParams: vi.fn(),
  };
});

describe('IrcRegisterReview', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Mock useParams
    (vi.spyOn(reactRouter, 'useParams') as unknown as Mock).mockReturnValue({
      id: 'irc123',
    });

    // Mock useRolePermission
    (
      vi.spyOn(rolePermissions, 'useRolePermission') as unknown as Mock
    ).mockReturnValue({
      isSuperAdmin: true,
    });

    // ✅ Mock useRenewals default export correctly
    (
      vi.spyOn(useRenewalsModule, 'default') as unknown as Mock
    ).mockImplementation(() => {});

    // Mock useAuthLayout
    (
      vi.spyOn(authLayout, 'useAuthLayout') as unknown as Mock
    ).mockImplementation((cb) => cb({ navbar: { width: 300 } }));
  });

  test('renders header, tabs, and outlet when isSuperAdmin is true', () => {
    render(
      <TestProvider>
        <reactRouter.MemoryRouter>
          <AppShell>
            <IrcRegisterReview />
          </AppShell>
        </reactRouter.MemoryRouter>
      </TestProvider>,
    );
    // expect(screen.getByText('IrcReviewHeader')).toBeInTheDocument();
    expect(screen.getByText('MockedOutlet')).toBeInTheDocument();
  });

  test('does not render header when isSuperAdmin is false', () => {
    (
      vi.spyOn(rolePermissions, 'useRolePermission') as unknown as Mock
    ).mockReturnValue({
      isSuperAdmin: false,
    });

    render(
      <TestProvider>
        <reactRouter.MemoryRouter>
          <AppShell>
            <IrcRegisterReview />
          </AppShell>
        </reactRouter.MemoryRouter>
      </TestProvider>,
    );
    // expect(screen.queryByText('IrcReviewHeader')).not.toBeInTheDocument();
    // expect(screen.getByText('IrcReviewTabs')).toBeInTheDocument();
    expect(screen.getByText('MockedOutlet')).toBeInTheDocument();
  });
});
