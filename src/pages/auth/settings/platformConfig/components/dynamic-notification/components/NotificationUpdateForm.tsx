import { IResponse } from '@/interface/api.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import router from '@/router';
import {
  notificationSettingSchema,
  TNotificationSetting,
} from '@/validations/notificationSetting.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import {
  Button,
  Divider,
  Group,
  Paper,
  rem,
  ScrollArea,
  Stack,
  Text,
  Textarea,
  TextInput,
  UnstyledButton,
  useMantineTheme,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconCode, IconDeviceFloppy, IconMail } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';

interface Variable {
  key: string;
  label: string;
}

const _availableVariables: Variable[] = [
  { key: '$IRC_NAME$', label: 'IRC Name' },
  { key: '$IRC_CREATOR_NAME$', label: 'IRC Creator Name' },
  { key: '$USER_NAME$', label: 'User Name' },
  { key: '$USER_EMAIL$', label: 'User Email' },
  { key: '$USER_ROLE$', label: 'User Role' },
  { key: '$DATE$', label: 'Date' },
  { key: '$MEMBER_NAME$', label: 'Member Name' },
  { key: '$ANNOUNCEMENT_TITLE$', label: 'Announcement Title' },
];

interface VariableListProps {
  onVariableClick: (variable: string) => void;
  type?: string;
}

const VariableList = ({ onVariableClick, type }: VariableListProps) => {
  const variableQuery = useFetch<'get', IResponse<Variable[]>>(
    `/notification-toggles/available-vars/?${type ? `type=${type}` : ''}`,
    'get',
  );
  const availableVariables = variableQuery.data?.data || [];
  const theme = useMantineTheme();

  return (
    <Stack gap="xs">
      <Group gap="xs" px={4}>
        <IconCode size={18} color={theme.colors.blue[6]} />
        <Text fz="sm" fw={600} c="gray.8">
          <Translation tkey="notificationSetting.email.templateVariables" />
        </Text>
      </Group>

      <Paper
        withBorder
        radius="md"
        bg="gray.0"
        p={4}
        className="shadow-sm border-gray-200"
      >
        <ScrollArea.Autosize mah={rem(454)} type="hover" scrollbarSize={6}>
          <Stack gap={6} p={4}>
            {availableVariables.map((variable) => (
              <UnstyledButton
                key={variable.key}
                onClick={() => onVariableClick(variable.key)}
                className="w-full"
              >
                <Paper
                  px="sm"
                  py={8}
                  radius="sm"
                  withBorder
                  bg="white"
                  className="hover:bg-blue-50 hover:border-blue-200 transition-all active:scale-[0.98] shadow-sm"
                >
                  <Stack gap={2}>
                    <Text fz="xs" fw={700} c="blue.7" ff="monospace">
                      {variable.key}
                    </Text>
                    <Text fz={11} c="gray.6" fw={500}>
                      {variable.label}
                    </Text>
                  </Stack>
                </Paper>
              </UnstyledButton>
            ))}
            {availableVariables.length === 0 && (
              <Text fz="xs" c="gray.5" ta="center" py="xl">
                No variables available
              </Text>
            )}
          </Stack>
        </ScrollArea.Autosize>
      </Paper>
      <Text fz={10} c="gray.5" fs="italic" ta="center">
        Click a variable to insert it at cursor
      </Text>
    </Stack>
  );
};

const IrcApprovalNotificationForm = ({
  form,
}: PropsWithForm<TNotificationSetting>) => {
  const { id } = useParams<{ id: string }>();
  const theme = useMantineTheme();
  const richTextRef = useRef<HTMLTextAreaElement>(null);
  const subjectInputRef = useRef<HTMLInputElement>(null);
  const [currentField, setCurrentField] = useState<'subject' | 'content'>(
    'content',
  );

  const settings = useFetch<'get', IResponse<TNotificationSetting>>(
    `/notification-toggles/${id}/`,
    'get',
    { enabled: !!id },
  );

  useEffect(() => {
    if (settings.data?.data) {
      const setting = settings.data.data;
      form.setValues({
        id: setting.id,
        is_notification: setting.is_notification,
        is_email: setting.is_email,
        email_subject: setting.email_subject || '',
        email_content: setting.email_content || '',
        notification_title: setting.notification_title || '',
        notification_message: setting.notification_message || '',
        key: setting.key || '',
        label: setting.label || '',
        description: setting.description || '',
      });
    }
  }, [settings.data]);

  useAuthLayout((appshellOption) => {
    if (appshellOption.navbar) {
      appshellOption.navbar.width = 350;
    }
  });

  const handleDiscard = () => {
    router.navigate(-1);
  };

  const handleVariableClick = useCallback(
    (variable: string) => {
      if (currentField === 'subject') {
        const input = subjectInputRef.current;
        if (!input) return;

        const start = input.selectionStart || 0;
        const end = input.selectionEnd || 0;
        const currentValue = form.values.email_subject || '';

        const newValue =
          currentValue.slice(0, start) + variable + currentValue.slice(end);

        form.setFieldValue('email_subject', newValue);

        // Focus and set cursor position after insertion
        setTimeout(() => {
          input.focus();
          input.setSelectionRange(
            start + variable.length,
            start + variable.length,
          );
        }, 0);
      } else {
        const textarea = richTextRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart || 0;
        const end = textarea.selectionEnd || 0;
        const currentValue = form.values.email_content || '';

        const newValue =
          currentValue.slice(0, start) + variable + currentValue.slice(end);

        form.setFieldValue('email_content', newValue);

        // Focus and set cursor position after insertion
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(
            start + variable.length,
            start + variable.length,
          );
        }, 0);
      }
    },
    [form, currentField],
  );

  // Track which field is focused
  const handleSubjectFocus = () => setCurrentField('subject');
  const handleContentFocus = () => setCurrentField('content');

  return (
    <Stack gap="md" p="xl" className="rounded-2xl bg-white w-full">
      <Stack gap={0}>
        <Text fz="body_m" fw={500}>
          <Translation tkey="notificationSetting.title" />
        </Text>
        <Text fz="caption_l" fw={400} c="gray.7">
          <Translation tkey="notificationSetting.description" />
        </Text>
      </Stack>

      <Divider />

      <Stack gap="sm">
        <Text fz="body_s" fw={500}>
          <Translation tkey="notificationSetting.settings" />
        </Text>
        <Paper p="sm" radius="sm" bg={theme.colors.gray[0]}>
          <Stack gap={0}>
            <Text fz="md" fw={600} c={theme.colors.gray[8]}>
              Notification Title
            </Text>
            <Text fz="sm" fw={500} c="gray.7">
              {settings.data?.data.label || 'N/A'}
            </Text>
            <Text fz="md" fw={600} c={theme.colors.gray[8]} mt={10}>
              Description
            </Text>
            <Text fz="sm" fw={400} c="gray.7">
              {settings.data?.data.description || 'N/A'}
            </Text>
          </Stack>
        </Paper>
        <Group grow mt={5}>
          <FormElements<'switch'>
            id="is_notification"
            type="switch"
            label={
              <Translation tkey="notificationSetting.enable.inAppNotifications" />
            }
            checked={form.values.is_notification}
            onChange={(event) =>
              form.setFieldValue('is_notification', event.currentTarget.checked)
            }
          />
          <FormElements<'switch'>
            id="is_email"
            type="switch"
            label={
              <Translation tkey="notificationSetting.enable.emailNotifications" />
            }
            checked={form.values.is_email}
            onChange={(event) =>
              form.setFieldValue('is_email', event.currentTarget.checked)
            }
          />
        </Group>
      </Stack>

      {form.values.is_email && (
        <Stack gap="sm">
          <Group align="center" gap="xs">
            <IconMail size={18} />
            <Text fz="body_s" fw={500}>
              <Translation tkey="notificationSetting.email.settings" />
            </Text>
          </Group>

          <TextInput
            label={<Translation tkey="notificationSetting.email.subject" />}
            placeholder="Subject..."
            ref={subjectInputRef as unknown as undefined}
            onFocus={handleSubjectFocus}
            value={form.values.email_subject}
            onChange={(event) =>
              form.setFieldValue('email_subject', event.currentTarget.value)
            }
          />

          <Group align="flex-start" gap="lg" wrap="nowrap" w="100%">
            <div style={{ flex: 1 }}>
              <Textarea
                style={{ display: 'none' }}
                ref={richTextRef}
                onFocus={handleContentFocus}
                value={form.values.email_content}
                onChange={(event) =>
                  form.setFieldValue('email_content', event.currentTarget.value)
                }
              />
              <FormElements
                label="Email Content"
                type="rich-text"
                id="email_content"
                maxHeight={500}
                minHeight={500}
                ref={richTextRef as unknown as undefined}
                placeholder="Write your email content here..."
                onFocus={handleContentFocus}
                value={form.values.email_content}
                onChange={(value: string) =>
                  form.setFieldValue('email_content', value)
                }
              />
            </div>
            <div style={{ width: rem(260), flexShrink: 0, marginTop: rem(28) }}>
              <VariableList
                onVariableClick={handleVariableClick}
                type={settings.data?.data?.type}
              />
            </div>
          </Group>
        </Stack>
      )}

      <Divider />

      <Group justify="flex-end" gap="sm">
        <Button variant="default" onClick={handleDiscard}>
          <Translation tkey="notificationSetting.discardBtn" />
        </Button>
        <Button
          leftSection={<IconDeviceFloppy size={18} />}
          type="submit"
          loading={form.submitting}
          // disabled={!form.isDirty()}
        >
          <Translation tkey="notificationSetting.saveBtn" />
        </Button>
      </Group>
    </Stack>
  );
};

const UpdateForm = withForm<TNotificationSetting>({
  url: 'notification-toggles',
  formMode: 'edit',
  mode: 'controlled',
  validationSchema: notificationSettingSchema,
  initialValues: {
    id: 0,
    is_notification: true,
    is_email: true,
    email_subject: '',
    email_content: '',
    notification_title: '',
    notification_message: '',
    key: '',
    label: '',
    description: '',
  },
  submitButton: { custom: true },
  transformData: (values) => ({
    ...values,
    is_notification: values.is_notification ? 'true' : 'false',
    is_email: values.is_email ? 'true' : 'false',
  }),
  postSubmissionOptions: {
    onSuccess: (_, { navigate }) => {
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: <Translation tkey="notificationSetting.updateSuccess" />,
      });
      navigate('/auth/platform-settings/dynamic-notification/');
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  },
})({ Component: IrcApprovalNotificationForm });

const NotificationUpdateForm = () => {
  const { id } = useParams();
  return (
    // <Sidebar>
    <UpdateForm mode="edit" sumbitMethod="patch" id={id} />
    // </Sidebar>
  );
};

export default NotificationUpdateForm;
