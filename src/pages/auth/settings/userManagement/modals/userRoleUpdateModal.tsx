import { IResponse } from '@/interface/api.interface';
import { TUser } from '@/validations/user.validation';
import FormElements from '@components/Form/Elements';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Center,
  Divider,
  Group,
  rem,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { isNotEmpty, useForm } from '@mantine/form';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX } from '@tabler/icons-react';
import { prettyJoin } from '@utils/stringUtils';
import toastError from '@utils/toastError';
import { useState } from 'react';

type UserUpdateModalProps = {
  user: TUser;
};

const UserUpdateModal = ({ user }: UserUpdateModalProps) => {
  const { settings } = usePlatformSettings();

  const userDetail = useFetch<'post', IResponse<TUser>>(
    `/profiles/${user?.id}/update-role`,
    'post',
    {
      onSuccess() {
        queryClient.invalidateQueries({
          queryKey: ['profiles/'],
        });
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: 'User is successfully updated!',
        });
        modals.closeAll();
      },
      onError: (error) => {
        if (!error?.error) return;
        toastError(error.error);
        modals.closeAll();
      },
    },
  );

  const [isConfirmed, setIsConfirmed] = useState(false);

  // Initialize form with current user role
  // @ts-expect-error ignore
  const form = useForm<{ is_superuser: string }, { is_superuser: boolean }>({
    initialValues: {
      is_superuser: user?.is_superuser ? 'true' : 'false',
    },
    validate: {
      is_superuser: isNotEmpty('Please select a role to continue.'),
    },
    transformValues: (values: {
      is_superuser: string;
    }): { is_superuser: boolean } => {
      return {
        is_superuser: values.is_superuser === 'true' ? true : false,
      };
    },
  });

  function handleUpdateUser(values: { is_superuser: boolean }) {
    userDetail.mutate(values);
  }

  const userInIrc = user?.irc_count.details.some(
    (item) => item?.id == settings?.name_of_national_organization_governing_erc,
  );

  return (
    <Stack
      gap={rem(16)}
      component="form"
      // @ts-expect-error component is form not div
      onSubmit={form.onSubmit(handleUpdateUser)}
    >
      <Group justify="space-between" align="flex-start">
        <Group mb={rem(4)}>
          <Text fz="body_l" fw={500}>
            Update User Role (on the platform)
          </Text>
        </Group>

        <ActionIcon
          variant="light"
          size={'xs'}
          radius={'lg'}
          top={'-8px'}
          onClick={() => modals.close('userUpdate')}
        >
          <IconX color="gray" />
        </ActionIcon>
      </Group>

      <Divider />

      <Stack gap={0}>
        <Text fz={'caption_l'} fw={500}>
          User
        </Text>
        <Text fz={'body_s'} fw={400} c={'dimmed'}>
          {prettyJoin(
            user?.first_name,
            user?.middle_name as string,
            user?.last_name,
          )}
        </Text>
      </Stack>

      <FormElements
        id="is_superuser"
        label="Role"
        w="60%"
        size="sm"
        defaultValue={form.values.is_superuser ? 'true' : 'false'}
        defaultChecked={false}
        type="segmented"
        data={[
          {
            value: 'true',
            label: (
              <Tooltip
                label={
                  'This user already holds an IRC membership; therefore, the Super Admin role cannot be assigned to them.'
                }
                disabled={!user.irc_count.count || userInIrc}
              >
                <Center w={rem(150)} style={{ gap: 8 }}>
                  <Text>Super Admin</Text>
                  {form.values.is_superuser === 'true' && (
                    <IconCheck size={'16px'} />
                  )}
                </Center>
              </Tooltip>
            ),
            disabled: !!user.irc_count.count && !userInIrc,
          },
          {
            value: 'false',
            label: (
              <Center w={rem(150)} style={{ gap: 8 }}>
                <Text>Regular User</Text>
                {form.values.is_superuser === 'false' && (
                  <IconCheck size={'16px'} />
                )}
              </Center>
            ),
          },
        ]}
        {...form.getInputProps('is_superuser')}
      />

      <FormElements<'checkbox'>
        type="checkbox"
        label="I understand the impact of this role change"
        checked={isConfirmed}
        onChange={(e) => setIsConfirmed(e.currentTarget.checked)}
      />

      <Divider />

      <Group justify="flex-end" gap={rem(10)}>
        <Button variant="light" onClick={() => modals.close('userUpdate')}>
          Cancel
        </Button>
        <Tooltip
          label="You must acknowledge the impact of changing a user's role before proceeding."
          disabled={isConfirmed}
        >
          <Button
            type="submit"
            disabled={!isConfirmed}
            className={!isConfirmed ? 'cursor-not-allowed' : 'cursor-pointer'}
          >
            Update Role
          </Button>
        </Tooltip>
      </Group>
    </Stack>
  );
};

export default UserUpdateModal;
