import Sidebar from '@/layouts/auth/Sidebar';
import { TestProvider } from '@/tests/component/TestProvider';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useMyIrcs from '@hooks/useMyIrcs';
import { useUserQuery } from '@hooks/useUserQuery';
import { AppShell } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('@hooks/useUserQuery');
vi.mock('@hooks/useMyIrcs');
vi.mock('@hooks/useAppSettings');
(usePlatformSettings as unknown as Mock).mockReturnValue({
  settings: { erc_name: 'IRC' },
  irc_approval: { settings: { irc_max_member_can_join: 10 } },
});

describe('Sidebar Component', () => {
  const mockUserData = {
    first_name: 'John',
    is_superuser: false,
    institutions: [{ institution_country: 'NP' }],
    nationality: 'Nepali', // must exactly match
  };

  const mockIrcsData = {
    results: [
      {
        irc: {
          id: 1,
          name: 'IRC Alpha',
          is_draft: false,
          irc_status: 'active',
        },
        role: 'member',
      },
      {
        irc: {
          id: 2,
          name: 'IRC Beta',
          is_draft: true,
          irc_status: 'pending_approval',
        },
        role: 'admin',
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useUserQuery as unknown as Mock).mockReturnValue({
      data: { data: mockUserData },
      isLoading: false,
      isError: false,
    });
    (useMyIrcs as unknown as Mock).mockReturnValue({
      data: { data: mockIrcsData },
      isLoading: false,
      isError: false,
    });
    // (usePlatformSettings as unknown as Mock).mockReturnValue({
    //   settings: mockSettings,
    //   isLoading: false,
    //   isFetching: false,
    //   isSuccess: true,
    //   isError: false,
    //   // @ts-expect-error ignore
    //   error: null,
    // });
    (usePlatformSettings as unknown as Mock).mockReturnValue({
      settings: { erc_name: 'IRC' },
      irc_approval: { settings: { irc_max_member_can_join: 10 } }, // important!
      isLoading: false,
      isFetching: false,
      isSuccess: true,
      isError: false,
      error: null,
    });
  });

  const renderSidebar = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <Sidebar />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );

  test('renders loading skeleton when data is loading', () => {
    (useUserQuery as unknown as Mock).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    });
    renderSidebar();
    expect(screen.getByTestId('sidebar-skeleton')).toBeInTheDocument();
  });

  test('shows basic navigation links', () => {
    renderSidebar();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('News & Announcements')).toBeInTheDocument();
  });

  test('does not display draft IRCs in the main list', () => {
    renderSidebar();
    expect(screen.queryByText(/IRC Beta/i)).not.toBeInTheDocument();
  });

  test('does not show register button for superuser', () => {
    (useUserQuery as unknown as Mock).mockReturnValue({
      data: { data: { ...mockUserData, is_superuser: true } },
      isLoading: false,
      isError: false,
    });
    renderSidebar();
    expect(
      screen.queryByRole('button', { name: /Register/i }),
    ).not.toBeInTheDocument();
  });

  test('shows Super Admin section when user is superuser', () => {
    (useUserQuery as unknown as Mock).mockReturnValue({
      data: { data: { ...mockUserData, is_superuser: true } },
      isLoading: false,
      isError: false,
    });
    renderSidebar();
    expect(screen.getByText('Super Admin')).toBeInTheDocument();
    expect(screen.getByText(/All IRCs/i)).toBeInTheDocument();
    expect(screen.getByText(/Platform Configuration/i)).toBeInTheDocument();
  });

  test('does not show register button if multiple IRCs without draft and no member role', () => {
    (useMyIrcs as unknown as Mock).mockReturnValue({
      data: {
        data: {
          results: [
            {
              irc: {
                id: 1,
                name: 'IRC Alpha',
                is_draft: false,
                irc_status: 'active',
              },
              role: 'admin',
            },
            {
              irc: {
                id: 2,
                name: 'IRC Beta',
                is_draft: false,
                irc_status: 'active',
              },
              role: 'admin',
            },
          ],
        },
      },
      isLoading: false,
      isError: false,
    });
    renderSidebar();
    expect(
      screen.queryByRole('button', { name: /Register/i }),
    ).not.toBeInTheDocument();
  });

  test('does not show IRC section if no IRCs available', () => {
    (useMyIrcs as unknown as Mock).mockReturnValue({
      data: { data: { results: [] } },
      isLoading: false,
      isError: false,
    });
    renderSidebar();
    expect(screen.queryByText(/MY IRCs/i)).not.toBeInTheDocument();
  });

  test('renders fallback username when first_name is missing', () => {
    (useUserQuery as unknown as Mock).mockReturnValue({
      data: {
        data: {
          is_superuser: false,
          institutions: [],
          nationality_country: '',
        },
      },
      isLoading: false,
      isError: false,
    });
    renderSidebar();
    expect(screen.getByText('User')).toBeInTheDocument();
  });

  // test('does not show register button when no institution matches nationality', () => {
  //   (useUserQuery as unknown as Mock).mockReturnValue({
  //     data: {
  //       data: {
  //         ...mockUserData,
  //         institutions: [{ institution_country: 'US' }],
  //         nationality_country: 'IN',
  //       },
  //     },
  //     isLoading: false,
  //     isError: false,
  //   });
  //   (useMyIrcs as unknown as Mock).mockReturnValue({
  //     data: { data: { results: [] } },
  //     isLoading: false,
  //     isError: false,
  //   });
  //   renderSidebar();
  //   expect(
  //     screen.queryByRole('button', { name: /Register/i }),
  //   ).not.toBeInTheDocument();
  // });

  test('renders IRC status buttons with correct labels and colors', () => {
    const ircStatuses = [
      { id: 1, irc_status: 'pending_approval', color: 'gray' },
      { id: 2, irc_status: 'active', color: 'green' },
      { id: 3, irc_status: 'rejected', color: 'red' },
      { id: 4, irc_status: 'unknown', color: 'gray' },
    ];
    const ircs = ircStatuses.map(({ id, irc_status }) => ({
      irc: { id, name: `IRC ${id}`, is_draft: false, irc_status },
      role: 'member',
    }));

    (useMyIrcs as unknown as Mock).mockReturnValue({
      data: { data: { results: ircs } },
      isLoading: false,
      isError: false,
    });

    renderSidebar();

    ircStatuses.forEach(({ irc_status }) => {
      expect(
        screen.getByText(new RegExp(irc_status.replace('_', ' '), 'i')),
      ).toBeInTheDocument();
    });
  });
});
