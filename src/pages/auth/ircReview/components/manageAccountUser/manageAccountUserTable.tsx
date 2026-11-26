import NoData from '@/assets/no-data.png';
import { TAddMemberSchema } from '@/validations/irc.validation';
import List from '@components/List';
import {
  ActionIcon,
  Button,
  Flex,
  Image,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { useParams } from 'react-router-dom';
import { openAddAccountUserModal } from '../addMember';
import MemberActionMenu from '../memberActions/memberActionMenu';
import MemberStatusBadge from '../memberStatusBadge';
import { MANAGE_ACCOUNT_USER_MODAL_ID } from './index';

const colHelper = createColumnHelper<TAddMemberSchema>();

const manageAccountUserColumns = [
  colHelper.accessor('profile', {
    header: 'Name',
    id: 'profile',
    cell: ({ row }) => {
      return <Text size="caption_l">{row.original.fullname}</Text>;
    },
  }),
  colHelper.accessor('is_active', {
    id: 'status',
    header: 'Status',
    cell: ({ row }) => {
      return <MemberStatusBadge active={row.original.is_active} />;
    },
  }),
  colHelper.display({
    id: 'actions',
    header: '',
    cell: ({ row }) => {
      return <MemberActionMenu row={row.original} variant="accountUser" />;
    },
  }),
];

export default function ManageAccountUserTable() {
  const { id } = useParams();
  return (
    <Stack gap="lg">
      <Flex align="flex-start" justify="space-between">
        <Stack gap={0}>
          <Text fz="body_m" fw={500} c="gray.12">
            Manage Account Users
          </Text>
          <Text fz="caption_l" fw={400} c="dimmed">
            Account users manage financial tasks for this IRC, including
            verifying protocol submission fees.
          </Text>
        </Stack>
        <ActionIcon
          radius="xxl"
          variant="light"
          c="dimmed"
          size={24}
          onClick={() => modals.close(MANAGE_ACCOUNT_USER_MODAL_ID)}
        >
          <IconX size={14} stroke={2} />
        </ActionIcon>
      </Flex>
      <List<TAddMemberSchema>
        columns={manageAccountUserColumns}
        url={`irc/assistant-members/?irc=${id}&role=account`}
        noData={EmptyAccountUserContent()}
        listHeader={<ManageAccountUserTableHeader />}
      />
    </Stack>
  );
}

function ManageAccountUserTableHeader() {
  return (
    <Flex justify="space-between" align="center">
      <Text fw={500} fz="body_s">
        Account Users
      </Text>
      <Button size="sm" onClick={openAddAccountUserModal}>
        Add Account User
      </Button>
    </Flex>
  );
}

function EmptyAccountUserContent() {
  return (
    <Stack
      justify="center"
      align="center"
      py="xl"
      gap={0}
      h={{
        base: 200,
        md: 300,
        lg: 400,
      }}
    >
      <Image w={{ base: 100, md: 130, lg: 180 }} src={NoData} alt="No Data" />
      <Text size="body_l" fw={600} lh="body_l">
        No Account User Assigned
      </Text>
      <Text
        size="body_s"
        c="dimmed"
        lh="body_s"
        maw={rem(480)}
        ta="center"
        lineClamp={2}
      >
        Account users manage financial tasks for this IRC, including verifying
        protocol submission fees.
      </Text>
    </Stack>
  );
}
