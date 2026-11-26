import * as useFollowUpsHook from '@/pages/auth/ircReview/hooks/useFollowUps';
import * as usePlatformSettingsHook from '@hooks/useAppSettings';
import * as useFetchHook from '@hooks/useFetch';
import { modals } from '@mantine/modals';
import IrcActions from '@pages/auth/ircReview/IrcActions';
import { fireEvent, render, screen } from '@testing-library/react';
import * as useRolePermissionHook from '@utils/rolePermissions';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';
import type { ComponentProps } from 'react';
// Mock mantine modals
vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
  },
}));

// Mock other hooks as needed
vi.mock('@hooks/useAppSettings');
vi.mock('@utils/rolePermissions');
vi.mock('@/pages/auth/ircReview/hooks/useFollowUps');
vi.mock('@hooks/useFetch');

const defaultIrc = {
  id: '123',
  irc_status: 'pending_approval',
  under_renewal: false,
  completed_physical_visit: true,
  scheduled_for_deactivation: false,
} as unknown as ComponentProps<typeof IrcActions>['irc'];

describe('<IrcActions />', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    (
      usePlatformSettingsHook.usePlatformSettings as unknown as Mock
    ).mockReturnValue({
      settings: { erc_name: 'ERC' },
      isLoading: false,
      isError: false,
      isFetching: false,
      isSuccess: true,
      error: false,
    });

    (
      useRolePermissionHook.useRolePermission as unknown as Mock
    ).mockReturnValue({
      isSuperAdmin: true,
      checkPermission: () => true,
      role: 'super-admin',
    });

    (useFollowUpsHook.default as unknown as Mock).mockReturnValue({
      isLoading: false,
      pendingFollowUps: [],
      fixedFollowUps: [],
      resolvedFollowUps: [],
      allFollowUps: [],
      query: {}, // add the correct shape for the query object
    });

    (useFetchHook.default as unknown as Mock).mockReturnValue({
      data: { data: { results: [] } },
      isLoading: false,
      isError: false,
      error: null, // Change this line
      isPending: false,
      isSuccess: false,
      status: 'error',
      failureCount: 0,
      failureReason: undefined,
      isPaused: false,
    });
  });
  const renderComponent = () => {
    return render(
      <TestProvider>
        <MemoryRouter>
          <IrcActions irc={defaultIrc} />
        </MemoryRouter>
        ,
      </TestProvider>,
    );
  };
  it('renders Decline and Approve buttons for super admin when status is pending_approval', () => {
    renderComponent();

    expect(
      screen.getByRole('button', { name: /decline/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /approve submission/i }),
    ).toBeInTheDocument();
  });

  it('opens decline modal on Decline button click', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: /decline/i }));
    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({ modalId: 'application-decline' }),
    );
  });

  it('opens approve modal on Approve button click if enabled', () => {
    renderComponent();

    fireEvent.click(
      screen.getByRole('button', { name: /approve submission/i }),
    );
    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({ modalId: 'application-approve' }),
    );
  });
  // it('disables approve button if validation issues exist', () => {
  //   (useFetchHook.default as unknown as Mock).mockImplementation((url) => {
  //     if (typeof url === 'string') {
  //       if (url.includes('system-validation')) {
  //         return {
  //           data: {
  //             data: {
  //               results: [{ id: 1, issue: 'some issue' }],
  //             },
  //           },
  //           isLoading: false,
  //           isError: false,
  //         };
  //       }
  //       if (url.includes('app-settings')) {
  //         return {
  //           data: {
  //             data: {
  //               results: [],
  //             },
  //           },
  //           isLoading: false,
  //           isError: false,
  //         };
  //       }
  //     }
  //     return {
  //       data: undefined,
  //       isLoading: false,
  //       isError: false,
  //     };
  //   });

  //   renderComponent();

  //   const approveBtn = screen.getByTestId('approve-button');
  //   expect(approveBtn).toBeDisabled();
  // });

  // it('renders Edit button for active IRC with admin permission and renewal draft', () => {
  //   // Mock redux useSelector for currentRenewal
  //   (vi.spyOn(redux, 'useSelector') as unknown as Mock).mockImplementation((selector) =>
  //     selector({
  //       renewal: {
  //         currentRenewal: {
  //           status: 'draft',
  //         },
  //       },
  //     }),
  //   );

  //   // Mock role permissions
  //   (useRolePermissionHook.useRolePermission as unknown as Mock).mockReturnValue({
  //     isSuperAdmin: false,
  //     checkPermission: (perms: string[]) => perms.includes('admin'),
  //     role: 'admin',
  //   });

  //   const irc = {
  //     ...defaultIrc,
  //     irc_status: 'active',
  //     under_renewal: true,
  //   };

  //   render(<IrcActions irc={irc} />);

  //   expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
  // });
});
