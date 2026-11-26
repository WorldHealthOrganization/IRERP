import { IResponseError } from '@/interface/api.interface';
import { IProtocolListItem } from '@/interface/protocol.interface';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { Button, Menu, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconTrash } from '@tabler/icons-react';
import toastError from '@utils/toastError';

export default function DeleteMenuItem({
  protocol,
}: {
  protocol: IProtocolListItem;
}) {
  const deleteMutationQuery = useFetch<'delete', unknown>(
    `/protocols/about/${protocol.id}/`,
    'delete',
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          queryKey: ['protocols/about/my-protocols/'],
          exact: false,
        });
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: 'Protocol deleted successfully',
        });
      },
      onError: (error) => {
        toastError(error as unknown as IResponseError);
      },
    },
  );

  const openProtocolDeleteConfirmModal = () =>
    modals.openConfirmModal({
      title: (
        <Text size="body_m" fw={500}>
          Are you sure you want to delete this protocol?
        </Text>
      ),
      centered: true,
      children: (
        <Text fz="caption_l" c="gray.7">
          This action cannot be undone. This will permanently delete the
          protocol and all associated data.
        </Text>
      ),
      labels: { confirm: 'Confirm', cancel: 'Cancel' },
      onConfirm: () => deleteMutationQuery.mutate({}),
      cancelProps: {
        size: 'sm',
      },
      confirmProps: {
        size: 'sm',
      },
    });

  return (
    <Menu.Item className="p-0 hover:bg-red-100">
      <Button
        variant="transparent"
        c="red"
        fw={400}
        size="sm"
        rightSection={<IconTrash size={16} />}
        onClick={openProtocolDeleteConfirmModal}
      >
        Delete
      </Button>
    </Menu.Item>
  );
}
