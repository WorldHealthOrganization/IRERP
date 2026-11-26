import { IListReponse } from '@/interface/api.interface';
import { TUser } from '@/validations/user.validation';
import useFetch from '@hooks/useFetch';
import {
  ActionIcon,
  Menu,
  Paper,
  rem,
  Text,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import {
  IconDots,
  IconHexagonMinus,
  IconTrash,
  IconUserCog,
} from '@tabler/icons-react';
import { useState } from 'react';
import { handleUserActivateModal } from '../utils/handleUserActiveModal';
import { handleUserDeactivateModal } from '../utils/handleUserDeactivateModal';
import { handleUserDeleteModal } from '../utils/handleUserDeleteModal';
import { handleUserUpdateModal } from '../utils/hanldeUserUpdateModal';

const UserManagementAction = ({ row }: { row: TUser }) => {
  const theme = useMantineTheme();
  const [menuOpened, setMenuOpened] = useState<boolean>(false);

  // List of all superusers
  const userDetail = useFetch<'get', IListReponse<TUser>>(
    `/profiles/`,
    'get',
    {},
    'is_superuser=True',
  );

  const superuserCount = (userDetail.data?.data?.count ?? 0) > 1;
  const iaSingleSuperUser = userDetail.data?.data?.results?.find(
    (user: TUser) => user.id === row.id,
  );

  return (
    <>
      <Menu
        width={200}
        shadow="md"
        position="bottom-end"
        offset={4}
        onOpen={() => setMenuOpened(true)}
        onClose={() => setMenuOpened(!menuOpened)}
        disabled={!superuserCount && !!iaSingleSuperUser}
      >
        <Menu.Target>
          {!superuserCount && iaSingleSuperUser ? (
            <Tooltip
              c={'gray'}
              bg="none"
              arrowOffset={10}
              arrowSize={4}
              multiline
              position="bottom-start"
              offset={{ mainAxis: 0, crossAxis: -180 }}
              transitionProps={{ transition: 'pop', duration: 200 }}
              w={220}
              label={
                <Paper
                  withBorder
                  p={rem(8)}
                  className="border-1 border-gray-200 capitalize"
                >
                  <Text fz="caption_m" tt="none">
                    You’re the only superuser. Please assign superuser access to
                    another user before taking this action.
                  </Text>
                </Paper>
              }
            >
              <ActionIcon
                variant={'filled'}
                radius="md"
                color="gray.2"
                c={'dimmed'}
              >
                <IconDots size={16} />
              </ActionIcon>
            </Tooltip>
          ) : (
            <ActionIcon
              variant={menuOpened ? 'light' : 'default'}
              fz="caption_l"
              radius="md"
              style={{
                border: menuOpened ? '1px solid transparent' : undefined,
                borderColor: menuOpened ? theme.colors.blue[5] : undefined,
                boxShadow: menuOpened
                  ? '0 0 0 4px rgba(34, 139, 230, 0.2)'
                  : undefined,
                backgroundColor: menuOpened
                  ? 'rgba(34, 139, 230, 0.08)'
                  : undefined,
              }}
            >
              <IconDots size={16} />
            </ActionIcon>
          )}
          {/* <ActionIcon
            variant={menuOpened ? 'light' : 'default'}
            size="lg"
            radius="md"
            style={{
              border: menuOpened ? '1px solid transparent' : undefined,
              borderColor: menuOpened ? theme.colors.blue[5] : undefined,
              boxShadow: menuOpened
                ? '0 0 0 4px rgba(34, 139, 230, 0.2)'
                : undefined,
              backgroundColor: menuOpened
                ? 'rgba(34, 139, 230, 0.08)'
                : undefined,
            }}
          >
            <IconDots size={20} />
          </ActionIcon> */}
        </Menu.Target>

        <Menu.Dropdown>
          {row.is_active && (
            <Menu.Item
              leftSection={<IconUserCog color="gray" />}
              onClick={() => handleUserUpdateModal(row)}
              fz="caption_l"
            >
              Update Role
            </Menu.Item>
          )}

          {/* <Menu.Item leftSection={<IconLockOpen color="gray" />}>
            Unlock Account
          </Menu.Item> */}
          <Menu.Item
            fz="caption_l"
            leftSection={
              row.active_role ? (
                <IconHexagonMinus color="gray" />
              ) : (
                // <IconHexagonPlus color="gray" />
                ''
              )
            }
            onClick={
              row.is_active
                ? () => handleUserDeactivateModal(row)
                : () => handleUserActivateModal(row)
            }
          >
            {row.is_active ? 'Deactivate User' : 'Activate User'}
          </Menu.Item>

          <Menu.Item
            fz="caption_l"
            leftSection={<IconTrash color="gray" />}
            onClick={() => handleUserDeleteModal(row)}
          >
            Delete User
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </>
  );
};

export default UserManagementAction;
