import { TUser } from '@/validations/user.validation';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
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
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import { prettyJoin } from '@utils/stringUtils';
import z from 'zod';
import { handleUserDeactivationConfirmModal } from '../utils/handleUserDeactivateConfirmModal';

type UserDeactivateModalProps = {
  user: TUser;
};

const UserDeactivateModal = ({ user }: UserDeactivateModalProps) => {
  const { t } = useTranslation();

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

  const deactivateVerification = useFetch<'get', TUser>(
    `/profiles/${user?.id}/deactivate/`,
    'get',
  );
  const form = useForm<{ reason: string }>({
    mode: 'controlled',
    initialValues: {
      reason: '',
    },
    validate: zodResolver(
      z.object({
        reason: z.string().min(1, 'Please provide a reason for deactivation.'),
      }),
    ),
  });

  function handleDeactivateUser(values: { reason: string }) {
    // @ts-expect-error fix later
    if (deactivateVerification.data?.data?.can_delete_profile === true) {
      deactivateUser.mutate(values);
    } else {
      handleUserDeactivationConfirmModal(user);
    }
  }

  const settings = usePlatformSettings();

  return (
    <Stack
      component="form"
      // @ts-expect-error component is form not div
      onSubmit={form.onSubmit(handleDeactivateUser)}
    >
      <Group justify="space-between" align="flex-start">
        <Group mb={rem(4)}>
          <Text fz="body_l" fw={500}>
            Deactivate User
          </Text>
        </Group>

        <ActionIcon
          variant="light"
          size="sm"
          radius="sm"
          top="-8px"
          onClick={() => modals.close('userDeactivate')}
        >
          <IconX color="gray" size={rem(16)} />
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
          will be deactivated and lose access to this System.
        </Text>
        <Text c="dimmed">No data will be lost.</Text>
        <Text my="lg" fw={700} fz="body_s" c="dimmed">
          Are you sure you want to proceed?
        </Text>

        <Textarea
          label="Please provide a reason for deactivation"
          id="reason"
          rows={5}
          placeholder={
            settings.settings?.erc_name
              ? t('userDeactivateModal.inputs.placeholder', {
                  IRC: settings.settings?.erc_name,
                })
              : t('userDeactivateModal.inputs.placeholder', { IRC: 'IRC' })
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
          withAsterisk
        />
      </Stack>

      <Group justify="flex-end">
        <Button
          variant="light"
          fz="caption_l"
          size="sm"
          onClick={() => modals.close('userDeactivate')}
        >
          Cancel & Keep User Active
        </Button>
        <Button type="submit" bg="red.7" fz="caption_l" size="sm">
          Deactivate User
        </Button>
      </Group>
      <FormValues mode="controlled" form={form} formState={{}} />
    </Stack>
  );
};

export default UserDeactivateModal;
