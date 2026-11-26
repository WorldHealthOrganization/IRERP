import { TWorkingStatus } from '@/validations/status.validation';
import List from '@components/List';
import Actions from '@components/List/Actions';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { Box, Button, useMantineTheme } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconPlus, IconX } from '@tabler/icons-react';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useState } from 'react';
import { CreateWorkingStatus } from './createWorkingStatus';

const WorkingStatus = () => {
  const [openCreateWorkStatus, setopenCreateWorkStatus] = useState<
    boolean | string
  >(false);
  const deleteWorkingStatus = useFetch<'delete', TWorkingStatus>(
    '/institution-working-status/',
    'delete',
    {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['/institution-working-status/'],
        });
      },
    },
  );
  const colHelper = createColumnHelper<TWorkingStatus>();

  const theme = useMantineTheme();

  const columns = [
    colHelper.accessor('label', {
      header: 'Label',
    }),

    colHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <Actions
          actions={[
            {
              type: 'edit',
              tooltip: 'Edit',
              id: 'edit',
              onClick: () => {
                setopenCreateWorkStatus(false);
                setopenCreateWorkStatus(String(row.original.id));
              },
            },

            {
              type: 'delete',
              tooltip: 'Delete',
              id: 'delete',
              onClick: () => {
                modals.openConfirmModal({
                  title: 'Do you want to delete this Status ?',

                  labels: {
                    confirm: 'Delete',
                    cancel: 'Cancel',
                  },
                  onConfirm: () => {
                    deleteWorkingStatus.mutate({ id: row.original.id });
                  },
                });
              },
            },
          ]}
        />
      ),
    }),
  ];

  return (
    <Box flex={1}>
      <List<TWorkingStatus>
        title="Working Status"
        columns={columns as ColumnDef<TWorkingStatus>[]}
        url="/institution-working-status/"
        headerBtns={[
          <Button
            key="create-working-status"
            leftSection={openCreateWorkStatus ? <IconX /> : <IconPlus />}
            color={openCreateWorkStatus ? 'red' : theme.colors.blue[6]}
            onClick={() => setopenCreateWorkStatus((prev) => !prev)}
          >
            {openCreateWorkStatus ? 'Close' : 'Create'}
          </Button>,
        ]}
        listHeader={
          openCreateWorkStatus ? (
            <CreateWorkingStatus
              {...spreadOnCondition(typeof openCreateWorkStatus === 'string', {
                id: openCreateWorkStatus,
                mode: 'edit',
              })}
              onSubmit={() => {
                setopenCreateWorkStatus(false);
              }}
            />
          ) : undefined
        }
      />
    </Box>
  );
};

export default WorkingStatus;
