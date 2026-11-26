import List from '@components/List';
import NoData from '@components/Table/NoData';
import {
  ActionIcon,
  Badge,
  rem,
  ScrollAreaAutosize,
  Stack,
  Text,
} from '@mantine/core';
import { IconEdit } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';

// Define the NotificationSetting interface with proper types
export interface NotificationSetting {
  id: number;
  key: string;
  label: string;
  description: string;
  is_email: boolean;
  is_notification: boolean;
  email_subject: string;
  email_content: string;
  notification_title: string | null;
  notification_message: string | null;
}

const columnHelper = createColumnHelper<NotificationSetting>();

const DynamicNotificationTable = () => {
  const navigate = useNavigate();

  const handleEdit = (id: number) => {
    navigate(`/auth/platform-settings/dynamic-notification/${id}`);
  };

  const columns = [
    columnHelper.display({
      id: 'sn',
      header: 'S.N',
      cell: ({ row, table }) => {
        const pageIndex = table.getState().pagination.pageIndex;
        const pageSize = table.getState().pagination.pageSize;
        return (
          <Text c="dimmed" fz="caption_m">
            {pageIndex * pageSize + row.index + 1}
          </Text>
        );
      },
    }),

    columnHelper.accessor('label', {
      id: 'name',
      header: 'Notification Name',
      cell: ({ getValue }) => <Text size="caption_l">{getValue()}</Text>,
    }),
    columnHelper.accessor('is_email', {
      id: 'is_email',
      header: 'Is Email',
      cell: ({ getValue }) => (
        <Badge bg={getValue() ? '#e5f9ee' : '#eb696020'} c={'dark'}>
          {getValue() ? 'Yes' : 'No'}
        </Badge>
      ),
    }),
    columnHelper.display({
      id: 'action',
      header: 'Action',
      cell: ({ row }) => (
        <ActionIcon
          size="lg"
          onClick={() => handleEdit(row.original.id)}
          variant={'outline'}
          radius="md"
          color="gray.2"
          c={'dimmed'}
        >
          <IconEdit size={18} />
        </ActionIcon>
      ),
    }),
  ];

  return (
    <Stack gap={rem(0)} w="100%">
      <ScrollAreaAutosize
        mx="auto"
        w="100%"
        mah="calc(100vh - 168px)"
        scrollbars="y"
        offsetScrollbars="y"
      >
        <List<NotificationSetting>
          noData={<NoData notFoundMessage="No Notification found.." />}
          url="notification-toggles"
          title="Notification Settings"
          columns={columns}
        />
      </ScrollAreaAutosize>
    </Stack>
  );
};

export default DynamicNotificationTable;
