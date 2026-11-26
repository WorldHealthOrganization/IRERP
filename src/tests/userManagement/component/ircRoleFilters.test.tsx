import { TestProvider } from '@/tests/component/TestProvider';
import IRCRoleFilters from '@pages/auth/settings/userManagement/components/ircRoleFilters';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock __IRC_ROLES__ globally
vi.stubGlobal('__IRC_ROLES__', [
  { value: 'member', label: 'Member' },
  { value: 'admin', label: 'Admin' },
]);

// Mock usePlatformSettings
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'IRC' },
  }),
}));

describe('IRCRoleFilters', () => {
  it('renders IRC roles and updates filters on click', () => {
    const setFilters = vi.fn();
    const filters = { irc_role: ['member'] };

    render(
      <TestProvider>
        {/* @ts-expect-error fix later */}
        <IRCRoleFilters filters={filters} setFilters={setFilters} />
      </TestProvider>,
    );

    // Check that both roles appear
    expect(screen.getByLabelText('Member')).toBeInTheDocument();
    expect(screen.getByLabelText('Admin')).toBeInTheDocument();

    // Member should be checked
    expect(screen.getByLabelText('Member')).toBeChecked();
    expect(screen.getByLabelText('Admin')).not.toBeChecked();

    // Click Admin
    fireEvent.click(screen.getByLabelText('Admin'));

    // Expect setFilters to be called with both roles
    expect(setFilters).toHaveBeenCalledWith({
      irc_role: ['member', 'admin'],
    });
  });
});
