import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock subcomponents
vi.mock('@pages/auth/ircReview/ircSummary/components/adminAction', () => ({
  default: () => <div>AdminAction</div>,
}));
vi.mock('@pages/auth/ircReview/ircSummary/components/superAdminAction', () => ({
  default: () => <div>SuperAdminAction</div>,
}));

// Mock useParams
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: vi.fn(() => ({ id: '123' })),
  };
});

// Mock useRolePermission
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: vi.fn(),
}));

import { TestProvider } from '@/tests/component/TestProvider';
import IrcApplicationAction from '@pages/auth/ircReview/ircSummary/components/IrcApplicationAction';
import { useRolePermission } from '@utils/rolePermissions';

describe('IrcApplicationAction', () => {
  it('renders SuperAdminAction when isSuperAdmin is true', () => {
    (useRolePermission as any).mockReturnValue({
      isSuperAdmin: true,
      checkPermission: vi.fn(),
    });

    render(
      <TestProvider>
        <IrcApplicationAction />
      </TestProvider>,
    );
    expect(screen.getByText('SuperAdminAction')).toBeInTheDocument();
  });

  it('renders AdminAction when isSuperAdmin is false and user is admin', () => {
    (useRolePermission as any).mockReturnValue({
      isSuperAdmin: false,
      checkPermission: vi.fn((roles) => roles.includes('admin')),
    });

    render(
      <TestProvider>
        <IrcApplicationAction />
      </TestProvider>,
    );
    expect(screen.getByText('AdminAction')).toBeInTheDocument();
  });

  it('renders the approved status page when neither superAdmin nor admin', () => {
    (useRolePermission as any).mockReturnValue({
      isSuperAdmin: false,
      checkPermission: vi.fn(() => false),
    });

    render(
      <TestProvider>
        <IrcApplicationAction />
      </TestProvider>,
    );
    expect(screen.getByText('IRC Approved')).toBeInTheDocument();
  });
});
