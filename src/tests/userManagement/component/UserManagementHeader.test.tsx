import { TestProvider } from '@/tests/component/TestProvider';
import UserManagementHeader from '@pages/auth/settings/userManagement/components/userManagementHeader';
import { render, screen } from '@testing-library/react';
import { describe, it } from 'vitest';

describe('UserManagementHeader', () => {
  it('renders title and subtitle correctly', () => {
    render(
      <TestProvider>
        <UserManagementHeader />
      </TestProvider>,
    );

    expect(screen.getByText('User Management')).toBeInTheDocument();
    expect(
      screen.getByText('Manage users and user access'),
    ).toBeInTheDocument();
  });

  it('renders the Divider component', () => {
    render(
      <TestProvider>
        <UserManagementHeader />
      </TestProvider>,
    );

    // Assert there is a Divider element (rendered as <hr>)
    const divider = screen.getByRole('separator');
    expect(divider).toBeInTheDocument();
  });
});
