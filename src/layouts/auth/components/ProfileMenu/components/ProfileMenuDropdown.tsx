import { IResponse } from '@/interface/api.interface';
import {
  AUTH_ACCOUNT_MANAGEMENT_ROUTE,
  AUTH_USER_PROFILE,
} from '@/route-names';
import { TLogout } from '@/validations/auth.validation';
import performLogout from '@utils/logout';
import useFetch from '@hooks/useFetch';
import { Menu } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconLogout, IconSettings, IconUser } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

export default function ProfileMenuDropdown() {
  const navigate = useNavigate();
  const logout = useFetch<'post', TLogout, IResponse<TLogout>>(
    '/auth/revoke',
    'post',
  );

  return (
    <>
      <Menu.Item
        leftSection={<IconUser />}
        onClick={() => navigate(AUTH_USER_PROFILE)}
      >
        Profile
      </Menu.Item>
      <Menu.Item
        leftSection={<IconSettings />}
        onClick={() => navigate(AUTH_ACCOUNT_MANAGEMENT_ROUTE)}
      >
        Account Management
      </Menu.Item>
      <Menu.Item
        leftSection={<IconLogout />}
        variant="subtle"
        color="red.6"
        onClick={() => {
          const refreshToken = localStorage.getItem('irerp_refresh');
          if (refreshToken) {
            logout
              .mutateAsync({ refresh: refreshToken })
              .then(() => {
                notifications.show({
                  color: 'green',
                  title: 'Success!',
                  message: 'You have successfully logged out.',
                });
                performLogout();
              })
              .catch((error) => {
                if (error?.code === 401) {
                  performLogout();
                }
                notifications.show({
                  color: 'red',
                  title: 'Error!',
                  message: 'Logout failed. Please try again.',
                });
              });
          } else {
            notifications.show({
              color: 'green',
              title: 'Success!',
              message: 'You have successfully logged out.',
            });
            performLogout();
          }
        }}
      >
        Logout
      </Menu.Item>
    </>
  );
}
