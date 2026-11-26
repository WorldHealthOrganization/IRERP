import { useUserQuery } from '@hooks/useUserQuery';
import { Avatar, Box, Menu, rem } from '@mantine/core';
import { prettyJoin } from '@utils/stringUtils';
import ProfileMenuDropdown from './components/ProfileMenuDropdown';

export default function ProfileMenu() {
  const userData = useUserQuery();

  return (
    <>
      <Menu
        withinPortal
        styles={{
          dropdown: {
            position: 'fixed',
            top: rem(55),
          },
        }}
      >
        <Menu.Target>
          <Box style={{ cursor: 'pointer' }}>
            <Avatar
              h={rem(40)}
              w={rem(40)}
              name={prettyJoin(
                userData?.data?.data?.first_name as string,
                userData?.data?.data?.middle_name as string,
                userData?.data?.data?.last_name as string,
              )}
              src={userData?.data?.data?.image}
              color="initials"
            />
          </Box>
        </Menu.Target>
        <Menu.Dropdown maw={rem(200)}>
          <ProfileMenuDropdown />
        </Menu.Dropdown>
      </Menu>
    </>
  );
}
