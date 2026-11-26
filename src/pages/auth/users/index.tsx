import { TUser } from '@/validations/user.validation';
import List from '@components/List';
import Actions from '@components/List/Actions';
import { Button, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconCircleCheckFilled,
  IconCircleXFilled,
  IconPlus,
} from '@tabler/icons-react';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import { Link } from 'react-router-dom';

export default function Users() {
  const colHelper = createColumnHelper<TUser>();

  const columns = [
    colHelper.accessor('first_name', {
      header: 'Name',
      cell: ({ row }) =>
        `${row.original.first_name} ${row.original.middle_name || ''} ${row.original.last_name}`,
    }),
    colHelper.accessor('email', {
      header: 'Email',
    }),
    colHelper.accessor('gender', {
      header: 'Gender',
    }),

    colHelper.display({
      header: 'Actions',
      cell({ row }) {
        return (
          <Actions
            actions={[
              {
                id: 'activate',
                type: 'custom',
                tooltip: row.original.is_active
                  ? 'Deactivate user'
                  : 'Activate user',
                color: row.original.is_active ? 'red.6' : 'green.6',
                icon: row.original.is_active ? (
                  <IconCircleXFilled />
                ) : (
                  <IconCircleCheckFilled />
                ),
                options: {
                  url: `/profiles/${row.original.id}`,
                  method: 'patch',
                },
                onClick({ mutate }) {
                  modals.openConfirmModal({
                    title: `${row.original.is_active ? 'Deactivate' : 'Activate'} User`,
                    labels: { confirm: 'confirm', cancel: 'cancel' },
                    children: (
                      <Text size="sm">
                        Are you sure you want to{' '}
                        {`${row.original.is_active ? 'deactivate' : 'activate'} User`}{' '}
                        this user?
                      </Text>
                    ),
                    onConfirm: () => {
                      mutate?.({ is_active: !row.original.is_active });
                    },
                  });
                },
              },
            ]}
          />
        );
      },
    }),
  ];

  return (
    <Stack>
      <List<TUser>
        title="Users"
        columns={columns as ColumnDef<TUser>[]}
        url="/profiles/"
        headerBtns={[
          <Button
            key="create-user"
            leftSection={<IconPlus />}
            component={Link}
            to="/auth/create-user"
          >
            Create
          </Button>,
        ]}
      />
    </Stack>
  );
}
