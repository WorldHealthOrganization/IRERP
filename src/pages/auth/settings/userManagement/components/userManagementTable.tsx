import { TUser } from '@/validations/user.validation';
import List from '@components/List';
import ProfileAvatar from '@components/profile/viewProfile';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFilter from '@hooks/useFilter';
import {
  Badge,
  Box,
  Drawer,
  em,
  Group,
  Paper,
  rem,
  Table,
  Text,
  Tooltip,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { createColumnHelper } from '@tanstack/react-table';
import { prettyJoin } from '@utils/stringUtils';
import { getRoleDisplayLabel } from '@utils/irc.utils';
import dayjs from 'dayjs';
import { handleUserDetailModal } from '../utils/handleUserDetailModal';
import NoData from './noData';
import UserManagementAction from './userManagementAction';
import UserManagementFilter from './userManagementFilter';
import UserManagementFilterModal from './userManagementFilterModal';
import UserManagementHeader from './userManagementHeader';

const UserManagementTable = () => {
  const colHelper = createColumnHelper<TUser>();
  const [opened, { open, close }] = useDisclosure(false);
  const { settings } = usePlatformSettings();

  const { filters, setFilters } = useFilter({
    defaultQuery: {
      role: '',
      member: '',
      platform_role: '',
      status: '',
    },
  });

  const columns = [
    colHelper.accessor('first_name', {
      id: 'full_name',
      header: 'User',
      enableSorting: true,
      cell: ({ row }) => {
        const first_name = row.original.first_name;
        const middle_name = row.original.middle_name;
        const last_name = row.original.last_name;
        const image = row.original.image;
        return (
          <Group gap="xs" wrap="nowrap" className="cursor-pointer min-w-fit">
            <ProfileAvatar
              src={image}
              alt={`${first_name} ${last_name}`}
              radius="full"
              userId={row.original.id as ID}
              size={em(40)}
              name={prettyJoin(first_name, middle_name as string, last_name)}
              mode="modal"
              onOpenModal={() => handleUserDetailModal(row.original?.id as ID)}
              textProps={{ c: 'dimmed' }}
            />
            {/* <Text fz="caption_l" c="dimmed" truncate="end" maw={150}>
                {row.original.email}
              </Text> */}
            {/* </Stack> */}
          </Group>
        );
      },
    }),

    colHelper.accessor('user', {
      id: 'status',
      header: 'Status',
      enableSorting: true,
      cell: ({ row }) => {
        return (
          <Badge
            size="lg"
            radius={'md'}
            fz="caption_m"
            fw={500}
            c={'dimmed'}
            variant="light"
            className="capitalize"
          >
            {row.original.is_active ? 'Active' : 'Inactive'}
          </Badge>
        );
      },
    }),
    colHelper.display({
      id: 'irc_count',
      header: `${settings?.erc_name} Membership`,

      cell: ({ row }) => {
        const details = row.original?.irc_count?.details ?? [];
        const count = row.original?.irc_count?.count;

        const rows = details.map((item, index) => (
          <Table.Tr key={index} c="dimmed">
            <Table.Td fw={400} fz="caption_l">
              {item.name}
            </Table.Td>
            <Table.Td>
              <Badge
                radius="md"
                size="xs"
                py={rem(9)}
                px={rem(9)}
                fz={'caption_m'}
                fw={500}
                c={'gray'}
                bg="white"
                className="border-1 border-gray-200 capitalize"
              >
                {getRoleDisplayLabel(item?.role)}
              </Badge>
            </Table.Td>
            <Table.Td>
              <Badge
                radius="md"
                size="xs"
                py={rem(9)}
                px={rem(9)}
                fz={'caption_m'}
                fw={500}
                c="gray"
                bg="white"
                className="border-1 border-gray-200 capitalize"
              >
                {item.status}
              </Badge>
            </Table.Td>
          </Table.Tr>
        ));
        return (
          <Tooltip
            withArrow
            multiline
            bg="none"
            transitionProps={{ transition: 'pop', duration: 300 }}
            disabled={!details?.length}
            label={
              <Paper
                withBorder
                p={rem(10)}
                className="border-1 border-gray-200 capitalize"
              >
                <Table fz="xs">
                  <Table.Thead bg="gray.0">
                    <Table.Tr c="dimmed" fw={500}>
                      <Table.Th>{settings?.erc_name} Name</Table.Th>
                      <Table.Th>Roles</Table.Th>
                      <Table.Th>Status</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>{rows}</Table.Tbody>
                </Table>
              </Paper>
            }
          >
            <Badge
              size="lg"
              radius="md"
              fz="caption_m"
              fw={500}
              c="dimmed"
              variant="light"
              className="capitalize"
            >
              {(count ?? 0) === 0
                ? 'none'
                : (count ?? 0) > 1
                  ? `${count ?? 0} ${settings?.erc_name ? `${settings.erc_name}s` : 'IRCs'}`
                  : `${count ?? 0} ${settings?.erc_name ? settings.erc_name : 'IRC'}`}
            </Badge>
          </Tooltip>
        );
      },
    }),

    colHelper.accessor('user', {
      id: 'date_joined',
      header: 'Registration Date',
      enableSorting: true,
      cell: ({ row }) => {
        return (
          <Text fz="caption_l" c={'dimmed'}>
            {dayjs(row.original.date_joined).isValid()
              ? dayjs(row.original.date_joined).format('MMM D, YYYY')
              : '-'}
          </Text>
        );
      },
    }),

    colHelper.accessor('user', {
      id: 'last_login',
      header: 'Last Login',
      enableSorting: true,
      cell: ({ row }) => {
        return (
          <Text fz="caption_l" c={'dimmed'}>
            {dayjs(row.original.last_login).isValid()
              ? dayjs(row.original.last_login).format('MMM D, YYYY')
              : '-'}
          </Text>
        );
      },
    }),

    colHelper.accessor('user', {
      id: 'role',
      header: 'Platform Role',
      enableSorting: true,
      cell: ({ row }) => {
        const isSuperuser = row.original.is_superuser;
        return row.original.active_role ? (
          <Badge
            radius="md"
            size="md"
            py={rem(12)}
            px={rem(12)}
            fz={'caption_m'}
            fw={500}
            c={'black'}
            bg={isSuperuser ? 'red.0' : 'white'}
            className="border-1 border-gray-400 capitalize"
          >
            {isSuperuser ? 'Super Admin' : 'User'}
          </Badge>
        ) : (
          '-'
        );
      },
    }),

    colHelper.display({
      id: 'actions',

      cell: ({ row }) => {
        return <UserManagementAction row={row.original} />;
      },
    }),
  ];

  return (
    <Box w="100%" style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
      <List<TUser>
        noData={<NoData />}
        url="profiles"
        columns={columns}
        title=""
        listHeader={<UserManagementHeader />}
        headerControls={
          <UserManagementFilter
            filters={filters}
            setFilters={setFilters}
            open={open}
          />
        }
        columnSelector={{
          label: 'Manage Columns',
          pick: [
            'technical_expertise',
            'role',
            'trainings',
            'irc_count',
            'institutions',
            'date_joined',
            'status',
          ],
        }}
      />
      <Drawer
        opened={opened}
        onClose={close}
        position="right"
        withCloseButton={false}
      >
        <UserManagementFilterModal
          closeDrawer={close}
          filters={filters}
          setFilters={setFilters}
        />
      </Drawer>
    </Box>
  );
};

export default UserManagementTable;
