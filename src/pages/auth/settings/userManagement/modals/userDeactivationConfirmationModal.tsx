import { TUser } from '@/validations/user.validation';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { ActionIcon, Button, Group, rem, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';

type UserDeactivateModalProps = {
  user: TUser;
};

const UserDeactivationConfirmModal = ({ user }: UserDeactivateModalProps) => {
  const deactivateVerification = useFetch<'get', TUser>(
    `/profiles/${user?.id}/deactivate/`,
    'get',
  );

  const deactivateUser = useFetch<'post', TUser>(
    `/profiles/${user?.id}/deactivate/`,
    'post',
    {
      onSuccess() {
        queryClient.invalidateQueries({
          queryKey: ['profiles/'],
        });
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: 'User is successfully deactivated!',
        });

        modals.closeAll();
      },
    },
  );

  function handleDeactivateUser(values: { reason: string }) {
    deactivateUser.mutate(values);
  }
  const { settings } = usePlatformSettings();
  return (
    <Stack
      component="form"
      onSubmit={(e) => {
        e.preventDefault();
        handleDeactivateUser({ reason: '' });
      }}
    >
      <Group justify="space-between" align="flex-start">
        <Group mb={rem(4)} w={'80%'}>
          <Text fz="body_l" fw={500}>
            {/* @ts-expect-error fix later */}
            {deactivateVerification.data?.data?.error as string}
          </Text>
        </Group>

        <ActionIcon
          variant="light"
          size={'xs'}
          radius={'lg'}
          top={'-8px'}
          onClick={() => modals.close('userDeactivate')}
        >
          <IconX color="gray" />
        </ActionIcon>
      </Group>

      <Stack gap={0}>
        <Text fz="body_s" c="dimmed">
          <Translation
            tkey="userDeactivateModal.description"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        </Text>
      </Stack>

      <Stack gap={rem(8)}>
        <Button type="submit" bg="red.1" fz="caption_l" c={'red.9'}>
          Deactivate User
        </Button>
        <Button
          variant="light"
          fz="caption_l"
          onClick={() => modals.close('membershipDeactivateModal')}
        >
          Cancel
        </Button>
      </Stack>
    </Stack>
  );
};

export default UserDeactivationConfirmModal;
