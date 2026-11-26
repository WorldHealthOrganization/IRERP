import { TestProvider } from '@/tests/component/TestProvider';
import * as useIrcHook from '@hooks/useIrc';
import * as useUserQueryHook from '@hooks/useUserQuery';
import { modals } from '@mantine/modals';
import IRCMenu from '@pages/auth/ircReview/components/IRCMenu';
import { fireEvent, render, screen } from '@testing-library/react';
import * as useRolePermissionHook from '@utils/rolePermissions';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

// Mock `modals.open`
vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
    close: vi.fn(),
  },
}));

// Mock translation component
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

describe('IRCMenu component', () => {
  const mockUser = { data: { data: { id: 1 } } };
  const mockIrc = {
    data: {
      data: {
        name: 'Test IRC',
        irc_status: 'active',
        irc_member: [{ id: 12, profile: { id: 1 } }],
      },
    },
  };

  const renderIRCMenu = (role: string[]) => {
    (
      vi.spyOn(useUserQueryHook, 'useUserQuery') as unknown as Mock
    ).mockReturnValue(mockUser as any);
    (
      vi.spyOn(useRolePermissionHook, 'useRolePermission') as unknown as Mock
    ).mockReturnValue({
      checkPermission: (roles: string[]) => roles.some((r) => role.includes(r)),
      role: role[0] ?? '', // Provide the first role or empty string
      isSuperAdmin: role.includes('super_admin'),
    });
    (vi.spyOn(useIrcHook, 'default') as unknown as Mock).mockReturnValue(
      mockIrc as any,
    );

    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/auth/platform-settings/irc/1']}>
          <IRCMenu />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders resign menu item for normal user', async () => {
    renderIRCMenu(['member']);

    fireEvent.click(screen.getByRole('button'));

    expect(await screen.findByText('ircMenu.resign')).toBeInTheDocument();
  });

  test('renders admin menu items', async () => {
    renderIRCMenu(['admin']);

    fireEvent.click(screen.getByRole('button'));

    expect(
      await screen.findByText('Manage Role Permission'),
    ).toBeInTheDocument();
    expect(await screen.findByText('ircMenu.resign')).toBeInTheDocument();
    expect(
      await screen.findByText('ircMenu.deactivateIrc'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Configure Bank Details'),
    ).toBeInTheDocument();
  });

  test('calls modal.open on configure bank details click for admin', async () => {
    renderIRCMenu(['admin']);

    fireEvent.click(screen.getByRole('button'));

    const bankDetailsItem = await screen.findByText('Configure Bank Details');
    fireEvent.click(bankDetailsItem);

    expect(modals.open).toHaveBeenCalled();
  });

  test('renders super_admin menu items', async () => {
    renderIRCMenu(['super_admin']);

    fireEvent.click(screen.getByRole('button'));

    expect(
      await screen.findByText('ircMenu.deactivateIrc'),
    ).toBeInTheDocument();
    expect(await screen.findByText('ircMenu.deleteIrc')).toBeInTheDocument();
  });

  test('calls modal.open on delete click for super_admin', async () => {
    renderIRCMenu(['super_admin']);

    fireEvent.click(screen.getByRole('button'));

    const deleteItem = await screen.findByText('ircMenu.deleteIrc');
    fireEvent.click(deleteItem);

    expect(modals.open).toHaveBeenCalled();
  });
});
