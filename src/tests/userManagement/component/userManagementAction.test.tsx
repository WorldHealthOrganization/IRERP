import * as fetchHook from '@hooks/useFetch';
import UserManagementAction from '@pages/auth/settings/userManagement/components/userManagementAction';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, it, vi, type Mock } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import * as userActivateModal from '@pages/auth/settings/userManagement/utils/handleUserActiveModal';
import * as userDeactivateModal from '@pages/auth/settings/userManagement/utils/handleUserDeactivateModal';
import * as userDeleteModal from '@pages/auth/settings/userManagement/utils/handleUserDeleteModal';
import * as userUpdateModal from '@pages/auth/settings/userManagement/utils/hanldeUserUpdateModal';

describe('UserManagementAction', () => {
  const mockRow = {
    id: 1,
    is_active: true,
    is_superuser: true,
    active_role: 'Admin',
  };

  beforeEach(() => {
    vi.resetAllMocks();

    (vi.spyOn(fetchHook, 'default') as unknown as Mock).mockReturnValue({
      data: {
        data: {
          count: 1,
          results: [mockRow], // Only one superuser
        },
      },
    });

    (
      vi.spyOn(userUpdateModal, 'handleUserUpdateModal') as unknown as Mock
    ).mockImplementation(() => {});
    (
      vi.spyOn(userActivateModal, 'handleUserActivateModal') as unknown as Mock
    ).mockImplementation(() => {});
    vi.spyOn(
      userDeactivateModal,
      'handleUserDeactivateModal',
    ).mockImplementation(() => {});
    (
      vi.spyOn(userDeleteModal, 'handleUserDeleteModal') as unknown as Mock
    ).mockImplementation(() => {});
  });

  // it('disables menu if user is the only superuser and shows tooltip', () => {
  //   render(
  //     <MantineProvider>
  //       <UserManagementAction row={mockRow} />
  //     </MantineProvider>,
  //   );

  //   const tooltipText = screen.getByText(/please assign superuser access/i);
  //   expect(tooltipText).toBeInTheDocument();

  //   const icon = screen.getByRole('button');
  //   expect(icon).toBeInTheDocument();
  // });

  it('renders menu and handles actions when user is not the only superuser', async () => {
    // Add a second superuser to mock
    const secondUser = { ...mockRow, id: 2 };
    (vi.spyOn(fetchHook, 'default') as unknown as Mock).mockReturnValue({
      data: {
        data: {
          count: 2,
          results: [mockRow, secondUser],
        },
      },
    });

    render(
      <TestProvider>
        {/* @ts-expect-error fix later */}
        <UserManagementAction row={mockRow} />
      </TestProvider>,
    );

    // Click the menu icon to open dropdown
    const icon = screen.getByRole('button');
    fireEvent.click(icon);

    const updateRole = await screen.findByText('Update Role');
    expect(updateRole).toBeInTheDocument();

    const deactivateUser = screen.getByText('Deactivate User');
    const deleteUser = screen.getByText('Delete User');

    fireEvent.click(updateRole);
    expect(userUpdateModal.handleUserUpdateModal).toHaveBeenCalledWith(mockRow);

    fireEvent.click(deactivateUser);
    expect(userDeactivateModal.handleUserDeactivateModal).toHaveBeenCalledWith(
      mockRow,
    );

    fireEvent.click(deleteUser);
    expect(userDeleteModal.handleUserDeleteModal).toHaveBeenCalledWith(mockRow);
  });

  // it('handles activation if user is inactive', () => {
  //   const inactiveUser = { ...mockRow, is_active: false };
  //   const secondUser = { ...mockRow, id: 2 };

  //   (vi.spyOn(fetchHook, 'default') as unknown as Mock).mockReturnValue({
  //     data: {
  //       data: {
  //         count: 2,
  //         results: [inactiveUser, secondUser],
  //       },
  //     },
  //   });

  //   render(
  //     <TestProvider>
  //       <UserManagementAction row={inactiveUser} />
  //     </TestProvider>,
  //   );

  //   const icon = screen.getByRole('button');
  //   fireEvent.click(icon);

  //   const activateUser = screen.getByText('Activate User');
  //   fireEvent.click(activateUser);
  //   expect(userActivateModal.handleUserActivateModal).toHaveBeenCalledWith(
  //     inactiveUser,
  //   );
  // });
});
