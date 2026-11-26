import {
  platformConfigurationSchema,
  TPlatformConfiguration,
} from '@/validations/platform.validation';
import FormElements from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useAppSettings, { appSettingsQueryOption } from '@hooks/useAppSettings';
import queryClient from '@libs/queryClient';
import {
  Button,
  Center,
  Divider,
  Group,
  Loader,
  rem,
  ScrollAreaAutosize,
  Skeleton,
  Stack,
  Text,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconDeviceFloppy } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useEffect } from 'react';
import Sidebar from './Sidebar';

const NotificationEmail = ({
  form,
  mutation,
}: PropsWithForm<TPlatformConfiguration>) => {
  const settings = useAppSettings(false, { filter: `group_name=notification` });

  useEffect(() => {
    const result = settings.data?.data.results.reduce(
      (
        acc: { [x: string]: string | boolean | string[] },
        curr: {
          id?: string | number;
          field_value?: string | boolean | string[];
          field_key?: string;
          group_name?: string;
          field_label?: string;
          field_remarks?: string;
        },
      ) => {
        if (!curr.field_key) return acc;
        const key = curr.field_key.toLowerCase();

        let value: string[] | boolean | string = '';

        if (Array.isArray(curr.field_value)) {
          value = curr.field_value;
        } else if (typeof curr.field_value === 'string') {
          try {
            value = JSON.parse(curr.field_value.replace(/'/g, '"'));
          } catch {
            value = curr.field_value;
          }
        } else if (typeof curr.field_value === 'boolean') {
          value = curr.field_value;
        }

        const booleanKeys = new Set([
          'required_otp_login',
          'irc_gender_diversity',
          'irc_require_odd_numbers',
          'irc_require_payment_proof',
          'irc_require_physical_visit',
          'irc_require_non_affiliated_members',
        ]);

        if (booleanKeys.has(key)) {
          value = value === 'true' || value === true;
        }

        if (typeof value === 'number') {
          value = String(value);
        }

        acc[key] = value;
        return acc;
      },
      {} as Record<string, string | boolean | string[]>,
    ) as Record<string, unknown>;
    form.setValues(result);
    form.resetDirty(result);
  }, [settings?.data]);

  const handleDiscard = () => {
    form.reset();
  };

  const isFormLoading = settings?.isLoading || mutation?.isPending;

  return (
    <>
      {settings.isLoading ? (
        <Center>
          <Loader color="blue" />
        </Center>
      ) : (
        <>
          <ScrollAreaAutosize
            mx="auto"
            w="full"
            h="calc(100vh - 232px)"
            scrollbars="y"
            offsetScrollbars="y"
          >
            <Group w={rem(720)}>
              <Stack gap={rem(4)}>
                <Text fz={'body_m'} fw={500}>
                  <Translation tkey="notificationEmail.title" />
                </Text>
                <Text fz={'caption_l'} fw={400} c={'gray.7'}>
                  <Translation tkey="notificationEmail.description" />
                </Text>
                <Divider />
              </Stack>
              <Stack gap={0}>
                <Skeleton visible={isFormLoading}>
                  <FormElements
                    id="notification_sender_email"
                    type="email"
                    label={<Translation tkey="notificationEmail.email.label" />}
                    placeholder="no-reply@example.org"
                    {...form.getInputProps('notification_sender_email')}
                  />
                </Skeleton>
                <HelperText
                  helperText={
                    <Translation tkey="notificationEmail.email.info" />
                  }
                />
              </Stack>
            </Group>
          </ScrollAreaAutosize>
          <Divider />
          <Group gap={8}>
            <Button variant="light" c={'black'} onClick={handleDiscard}>
              <Translation tkey="notificationEmail.discardBtn" />
            </Button>

            <Button
              leftSection={<IconDeviceFloppy />}
              type="submit"
              disabled={!form.isDirty()}
              loading={mutation?.isPending}
            >
              <Translation tkey="notificationEmail.saveBtn" />
            </Button>
          </Group>
        </>
      )}
    </>
  );
};

const NotificationEmailForm = withForm<TPlatformConfiguration>({
  url: 'app-settings',
  mode: 'controlled',
  initialValues: {
    notification_sender_email: '',
  },
  validationSchema: platformConfigurationSchema,
  submitButton: {
    custom: true,
  },
  postSubmissionOptions: {
    onSuccess: async () => {
      await queryClient.ensureQueryData(
        appSettingsQueryOption(false, { filter: `group_name=notification` }),
      );
      queryClient.refetchQueries(
        appSettingsQueryOption(false, { filter: `group_name=notification` }),
      );
      notifications.show({
        id: 'app-setting-success',
        color: 'green',
        title: 'Success!',
        message: <Translation tkey="appSetting.submitSuccessMessage" />,
        autoClose: 3000,
        withCloseButton: true,
      });
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  },
})({ Component: NotificationEmail });

const NotificationEmailContainer = () => {
  return (
    <Sidebar>
      <NotificationEmailForm />
    </Sidebar>
  );
};

export default NotificationEmailContainer;
