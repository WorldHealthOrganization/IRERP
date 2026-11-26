import { TUser } from '@/validations/user.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { isNotEmpty, useForm } from '@mantine/form';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import { prettyJoin } from '@utils/stringUtils';

type UserDeleteModalProps = {
  user: TUser;
};

const UserDeleteModal = ({ user }: UserDeleteModalProps) => {
  const { t } = useTranslation();

  const { settings } = usePlatformSettings();

  const deleteUser = useFetch<'delete', TUser>(`/profiles/`, 'delete', {
    onSuccess() {
      queryClient.refetchQueries({
        queryKey: ['/profiles/'],
      });
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: 'User is successfully deleted!',
      });

      modals.closeAll();
    },
  });

  const form = useForm<{ reason: string }>({
    mode: 'uncontrolled',
    validate: {
      reason: isNotEmpty('Please provide a reason for delete'),
    },
  });
  function handleDeleteUser() {
    deleteUser.mutate({ id: user.id });
  }
  return (
    <Stack
      component="form"
      // @ts-expect-error component is form not div
      onSubmit={form.onSubmit(handleDeleteUser)}
    >
      <Group justify="space-between" align="flex-start">
        <Group mb={rem(4)}>
          <Text fz="body_l" fw={500}>
            Delete User
          </Text>
        </Group>

        <ActionIcon
          variant="light"
          size={'xs'}
          radius={'lg'}
          top={'-8px'}
          onClick={() => modals.close('userDelete')}
        >
          <IconX color="gray" />
        </ActionIcon>
      </Group>

      <Stack gap={0}>
        <Text fz="body_s" c="dimmed">
          <strong>
            {prettyJoin(
              user?.first_name as string,
              user?.middle_name as string,
              user?.last_name as string,
            )}
          </strong>{' '}
          will be deleted and lose access to this System.
        </Text>
        <Text c="dimmed">No data will be lost.</Text>
        <Text my="lg" fw={700} fz="body_s" c="dimmed">
          Are you sure you want to proceed?
        </Text>

        <Textarea
          label="Please provide a reason for delete"
          id="reason"
          rows={5}
          placeholder={
            settings?.erc_name
              ? t('userDeleteModal.inputs.placeholder', {
                  IRC: settings?.erc_name,
                })
              : t('userDeleteModal.inputs.placeholder', { IRC: 'IRC' })
          }
          mb="md"
          autosize={false}
          styles={{
            input: {
              height: '120px',
              overflow: 'auto',
            },
          }}
          {...form.getInputProps('reason')}
          resize="vertical"
        />
      </Stack>

      <Group justify="flex-end">
        <Button
          variant="light"
          fz="caption_l"
          onClick={() => modals.close('userDelete')}
        >
          Cancel & Keep User Active
        </Button>
        <Button type="submit" bg="red.7" fz="caption_l">
          Delete User
        </Button>
      </Group>
    </Stack>
  );
};

export default UserDeleteModal;
