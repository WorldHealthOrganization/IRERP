import { TUser } from '@/validations/user.validation';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { ActionIcon, Button, Group, rem, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';

type UserActiveModalProps = {
  user: TUser;
};

const UserActiveModal = ({ user }: UserActiveModalProps) => {
  const activateUser = useFetch<'post', TUser>(
    `/profiles/${user?.id}/activate/`,
    'post',
    {
      onSuccess() {
        queryClient.invalidateQueries({
          queryKey: ['profiles/'],
        });
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: 'User is successfully activated!',
        });

        modals.closeAll();
      },
    },
  );

  function handleActivateUser(values: { reason: string }) {
    activateUser.mutate(values);
  }
  return (
    <Stack
      component="form"
      onSubmit={(e) => {
        e.preventDefault();
        handleActivateUser({ reason: '' });
      }}
    >
      <Group justify="space-between" align="flex-start">
        <Group mb={rem(4)} w={'80%'}>
          <Text fz="body_l" fw={500}>
            Activate User: “{user.first_name}”.
          </Text>
        </Group>

        <ActionIcon
          variant="light"
          size={'xs'}
          radius={'lg'}
          top={'-8px'}
          onClick={() => modals.close('userActivate')}
        >
          <IconX color="gray" />
        </ActionIcon>
      </Group>

      <Stack gap={0}>
        <Text fz="body_s" c="dimmed">
          Activate this user to ensure they can manage their profile, connect
          with others, and stay up to date.
        </Text>
      </Stack>

      <Stack gap={rem(8)}>
        <Button type="submit" bg="green.1" fz="caption_l" c={'green.9'}>
          Activate User
        </Button>
        <Button
          variant="light"
          fz="caption_l"
          onClick={() => modals.close('userActivate')}
        >
          Cancel
        </Button>
      </Stack>
    </Stack>
  );
};

export default UserActiveModal;
