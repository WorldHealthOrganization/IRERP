import theme from '@/theme';
import {
  deleteIrcSchema,
  TDeleteIrc,
} from '@/validations/deleteIrc.validation';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Card,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconAlertTriangleFilled, IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';

export const DeleteIrc = ({ form }: PropsWithForm<TDeleteIrc>) => {
  const settings = usePlatformSettings();
  const { t } = useTranslation();

  return (
    <Card px={0} pb={0} pt={rem(6)}>
      <Stack gap={rem(24)}>
        <Stack gap={rem(4)}>
          {/* Header section */}
          <Group justify="space-between">
            <Title fz="body_m" fw={500} data-testid="delete-modal-title">
              <Translation
                tkey="deleteIrcModal.title"
                options={{
                  IRC: settings.settings?.erc_name
                    ? settings.settings?.erc_name
                    : 'IRC',
                }}
              />
            </Title>

            <ActionIcon
              radius="xxl"
              variant="light"
              c="dimmed"
              size={24}
              onClick={() => modals.close('deleteIrcmodal')}
              top={rem(-1)}
            >
              <IconX size={14} stroke={2} />
            </ActionIcon>
          </Group>

          <Stack gap={rem(24)}>
            <Text fz="caption_l" c="dimmed" data-testid="delete-modal-warning">
              <Translation
                tkey="deleteIrcModal.text"
                options={{
                  IRC: settings.settings?.erc_name
                    ? settings.settings?.erc_name
                    : 'IRC',
                }}
              />
            </Text>
            <Text fz="caption_l" c="dimmed" mb="md">
              <Group gap={rem(4)}>
                <IconAlertTriangleFilled data-testid="warning-icon" />
                <Text fw={700} w={100}>
                  {t('deleteIrcModal.warningText')}:{' '}
                </Text>
              </Group>

              <Translation
                tkey="deleteIrcModal.warningSubtext"
                options={{
                  IRC: settings.settings?.erc_name
                    ? settings.settings?.erc_name
                    : 'IRC',
                }}
              />
            </Text>
          </Stack>

          <Stack gap={rem(24)}>
            <Text fz="caption_l" c="dimmed" fw={700}>
              <Translation
                tkey="deleteIrcModal.confirmationText"
                options={{
                  IRC: settings.settings?.erc_name
                    ? settings.settings?.erc_name
                    : 'IRC',
                }}
              />
            </Text>

            <Textarea
              label={
                <Text fw={500} fz="caption_l">
                  {t('deleteIrcModal.note')}
                </Text>
              }
              id="note"
              rows={3}
              placeholder="Write your notes..."
              mb="md"
              autosize={false}
              styles={{
                input: {
                  height: '120px',
                  overflow: 'auto',
                },
              }}
              {...form.getInputProps('note')}
              resize="vertical"
            />
          </Stack>
          <Stack gap={rem(8)}>
            <Button
              color={theme.colors?.red?.[7]}
              size="md"
              fz="caption_l"
              fw={400}
              type="submit"
              data-testid="confirm-delete-button"
            >
              <Translation
                tkey="deleteIrcModal.confirmationBtn"
                options={{
                  IRC: settings.settings?.erc_name
                    ? settings.settings?.erc_name
                    : 'IRC',
                }}
              />
            </Button>
            <Button
              onClick={() => modals.close('deleteIrcmodal')}
              variant="default"
              size="md"
              fz="caption_l"
              fw={400}
            >
              {t('deleteIrcModal.cancelBtn')}
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
};

const DeletIrcForm = withForm<TDeleteIrc>({
  url: '/irc',
  mode: 'uncontrolled',
  initialValues: {
    note: '',
  },
  validationSchema: deleteIrcSchema,
  submitButton: {
    custom: true,
  },
  postSubmissionOptions: {
    onSuccess: (_, { navigate }) => {
      queryClient.invalidateQueries({ queryKey: [`/irc/`] });
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: 'IRC is Successfully Deleted',
      });
      modals.close('deleteIrcmodal');

      navigate('/auth/dashboard/');
    },
    onError: (error) => {
      if (error?.error) {
        toastError(error.error);
      }
    },
  },
})({ Component: DeleteIrc });
const deleteIrcModal = (id: ID) => ({
  centered: true,
  modalId: 'deleteIrcmodal',
  withCloseButton: false,
  children: <DeletIrcForm mode="edit" id={id} disableGet submitMethod="post" />,
});

export default deleteIrcModal;
