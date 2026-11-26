import theme from '@/theme';
import {
  deactivateIrcSchema,
  TDeactivateIrc,
} from '@/validations/deactivateIrc.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import { usePlatformSettings } from '@hooks/useAppSettings';
import { ircQueryOption } from '@hooks/useIrc';
import { myIrcsQueryOption } from '@hooks/useMyIrcs';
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
import { IconX } from '@tabler/icons-react';
import { clearObject } from '@utils/objectUtils';
import toastError from '@utils/toastError';
import dayjs from 'dayjs';

const DeactivateIrc = ({ form }: PropsWithForm<TDeactivateIrc>) => {
  const settings = usePlatformSettings();
  const { t } = useTranslation();

  return (
    <Card px={0} pb={0} pt={rem(6)}>
      <Stack gap={rem(24)}>
        <Stack gap={rem(4)}>
          {/* Header section */}
          <Group justify="space-between">
            {/* deactivate title */}
            <Title fz="body_m" fw={500}>
              <Translation
                tkey="deactivateIrcModal.title"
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
              top={rem(-1)}
              onClick={() => modals.close('deactivateIrcModal')}
            >
              <IconX size={14} stroke={2} />
            </ActionIcon>
          </Group>

          <Stack gap={rem(24)}>
            {/* deactivate subtitle */}
            <Text fz="caption_l" c="dimmed">
              <Translation
                tkey="deactivateIrcModal.subtitle"
                options={{
                  IRC: settings.settings?.erc_name
                    ? settings.settings?.erc_name
                    : 'IRC',
                }}
              />
            </Text>
            {/*deactivate confirmation */}
            <Text fz="caption_l" c="dimmed" fw={700}>
              {t('deactivateIrcModal.confirmationText')}
            </Text>

            <Textarea
              label={
                // note
                <Text fw={500} fz="caption_l">
                  {t('deactivateIrcModal.note')}
                </Text>
              }
              id="note"
              rows={6}
              placeholder="Write your notes..."
              mb="xs"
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

            <FormElements
              label="Deactivation Date"
              type="date-picker"
              // placeholder={dayjs().format('DD/MM/YYYY')}
              placeholder="MM/DD/YYYY"
              id="date"
              mb={'xs'}
              minDate={new Date()}
              {...form.getInputProps('date')}
            />
          </Stack>

          <Stack gap={rem(8)}>
            {/* Button section */}
            <Button
              color={theme.colors?.red?.[7]}
              size="md"
              fz="caption_l"
              fw={400}
              type="submit"
            >
              {/* deactivate btn text */}
              {t('deactivateIrcModal.deactivateBtn')}
            </Button>
            <Button
              onClick={() => modals.close('deactivateIrcModal')}
              variant="default"
              size="md"
              fz="caption_l"
              fw={400}
            >
              {/* cancel btn text */}
              {t('deactivateIrcModal.cancelBtn')}
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
};

const DeactivateIrcForm = withForm<TDeactivateIrc>({
  url: '/irc',
  mode: 'controlled',
  initialValues: {
    note: '',
    date: null,
  },
  validationSchema: deactivateIrcSchema,
  submitButton: {
    custom: true,
  },
  transformData(data) {
    const deactivateData = {
      ...data,

      date: dayjs(data.date).format('YYYY-MM-DD'),
    };
    return clearObject(deactivateData);
  },

  postSubmissionOptions: {
    onSuccess: (_, { params }) => {
      queryClient.refetchQueries({
        queryKey: myIrcsQueryOption().queryKey,
      });
      queryClient.refetchQueries({
        queryKey: ircQueryOption(params?.id as ID, {
          enabled: !!params?.id,
        }).queryKey,
      });

      notifications.show({
        color: 'green',
        title: 'Success!',
        message: 'IRC is successfully deactivated!',
      });
      modals.close('deactivateIrcModal');
    },
    onError: (error) => {
      if (error?.error) {
        toastError(error.error);
      }
    },
  },
})({ Component: DeactivateIrc });

const deactivateIrcModal = (id: ID) => ({
  centered: true,
  modalId: 'deactivateIrcModal',
  withCloseButton: false,
  children: (
    <DeactivateIrcForm mode="edit" id={id} disableGet submitMethod="post" />
  ),
});

export default deactivateIrcModal;
