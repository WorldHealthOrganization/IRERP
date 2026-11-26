import { TestProvider } from '@/tests/component/TestProvider';
import * as appSettings from '@hooks/useAppSettings';
import * as useFetchHook from '@hooks/useFetch';
import * as useIrcHook from '@hooks/useIrc';
import * as useFollowUpsHook from '@pages/auth/ircReview/hooks/useFollowUps';
import Followup from '@pages/auth/ircReview/ircSummary/components/followup';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as rolePermissions from '@utils/rolePermissions';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
  },
}));

vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

const renderWithRouter = () => {
  render(
    <TestProvider>
      <MemoryRouter initialEntries={[`/irc/123/followup`]}>
        <Routes>
          <Route path="/irc/:id/followup" element={<Followup />} />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );
};

describe('<Followup />', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    (
      vi.spyOn(rolePermissions, 'useRolePermission') as unknown as Mock
    ).mockReturnValue({
      isSuperAdmin: true,
      checkPermission: vi.fn(),
    });

    (
      vi.spyOn(appSettings, 'usePlatformSettings') as unknown as Mock
    ).mockReturnValue({
      settings: { erc_name: 'ERCX' },
    });

    (vi.spyOn(useIrcHook, 'default') as unknown as Mock).mockReturnValue({
      data: { data: { name: 'Test IRC', under_renewal: false } },
    });

    (vi.spyOn(useFollowUpsHook, 'default') as unknown as Mock).mockReturnValue({
      pendingFollowUps: [
        {
          id: 2,
          fields: [{ field_title: 'Test Field' }],
          status: 'pending',
          content: 'Please fix this',
          irc_feedback: '',
        },
      ],
      fixedFollowUps: [],
      isLoading: false,
    });
  });

  // it('renders follow-up container and submit button for super admin', () => {
  //   renderWithRouter();

  //   expect(screen.getByTestId('followup-container')).toBeInTheDocument();
  //   expect(screen.getByTestId('followup-submit-button')).toBeInTheDocument();
  //   expect(
  //     screen.getByText(/Send Follow-Up Items to ERCX Admin/i),
  //   ).toBeInTheDocument();
  // });

  it('calls follow-up submit mutation on click for super admin', async () => {
    const mutateAsync = vi.fn().mockResolvedValue({});
    (vi.spyOn(useFetchHook, 'default') as unknown as Mock).mockReturnValue({
      mutateAsync,
    });

    renderWithRouter();

    const button = screen.getByTestId('followup-submit-button');
    fireEvent.click(button);

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalled();
    });
  });

  // it('shows modal when non-super-admin clicks submit', async () => {
  //   (vi.spyOn(rolePermissions, 'useRolePermission') as unknown as Mock).mockReturnValue({
  //     isSuperAdmin: false,
  //     checkPermission: vi.fn(),
  //   });

  //   renderWithRouter();

  //   const button = screen.getByTestId('followup-submit-button');
  //   fireEvent.click(button);

  //   await waitFor(() => {
  //     expect(modals.open).toHaveBeenCalled();
  //   });
  // });
});
