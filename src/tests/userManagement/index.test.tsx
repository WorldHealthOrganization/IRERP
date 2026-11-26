import UserManagement from '@pages/auth/settings/userManagement';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
// Mocking Sidebar and UserManagementTable components
vi.mock('@pages/auth/settings/platformConfig/components/Sidebar', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="mock-sidebar">{children}</div>
  ),
}));
vi.mock(
  '@pages/auth/settings/userManagement/components/userManagementTable',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="mock-user-table">User Management Table</div>
    ),
  }),
);

describe('UserManagement Page', () => {
  test('renders Sidebar and UserManagementTable correctly', () => {
    render(<UserManagement />);

    // Sidebar wrapper exists
    expect(screen.getByTestId('mock-sidebar')).toBeInTheDocument();

    // User table exists inside sidebar
    expect(screen.getByTestId('mock-user-table')).toBeInTheDocument();
    expect(screen.getByText('User Management Table')).toBeInTheDocument();
  });
});
