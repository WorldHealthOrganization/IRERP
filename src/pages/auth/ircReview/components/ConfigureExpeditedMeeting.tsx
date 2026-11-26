import { IResponse, IResponseError } from '@/interface/api.interface';
import FormElements from '@components/Form/Elements';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  Loader,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

export const CONFIGURE_EXPEDITED_MEETING_MODAL_ID =
  'configureExpeditedMeetingModal';

export const expeditedMeetingSettingsUrl = (ircId: ID) =>
  `/irc/${ircId}/expedited-meeting-settings/`;

interface IExpeditedMeetingSettings {
  expedited_meeting_enabled: boolean;
}

export default function ConfigureExpeditedMeeting() {
  const { id } = useParams();
  const url = expeditedMeetingSettingsUrl(id as ID);

  const form = useForm<IExpeditedMeetingSettings>({
    mode: 'controlled',
    initialValues: { expedited_meeting_enabled: false },
  });

  const settings = useFetch<'get', IResponse<IExpeditedMeetingSettings>>(
    url,
    'get',
    { enabled: !!id, retry: false },
  );

  const saveMutation = useFetch<
    'patch',
    IExpeditedMeetingSettings,
    IResponse<IExpeditedMeetingSettings>
  >(url, 'patch', { withId: true });

  useEffect(() => {
    const data = settings?.data?.data;
    if (data) {
      form.setValues({
        expedited_meeting_enabled: !!data.expedited_meeting_enabled,
      });
    }
  }, [settings?.data?.data]);

  function handleSubmit(values: IExpeditedMeetingSettings) {
    saveMutation.mutate(
      { expedited_meeting_enabled: values.expedited_meeting_enabled },
      {
        onSuccess: () => {
          queryClient.refetchQueries({ queryKey: [url] });
          notifications.show({
            color: 'green',
            title: 'Success!',
            message: 'Expedited review meeting settings saved.',
          });
          modals.close(CONFIGURE_EXPEDITED_MEETING_MODAL_ID);
        },
        onError: (error) => {
          toastError(
            ((error as unknown as AxiosError).response?.data ??
              error) as IResponseError,
          );
        },
      },
    );
  }

  return (
    <form
      onSubmit={form.onSubmit(handleSubmit)}
      data-testid="configure-expedited-meeting"
    >
      <Stack gap={rem(20)}>
        <Stack gap={rem(4)}>
          <Group justify="space-between" w="full">
            <Title fz="body_m" fw={500}>
              Expedited Review Meetings
            </Title>
            <ActionIcon
              radius="xxl"
              variant="light"
              c="dimmed"
              size={24}
              aria-label="Close"
              onClick={() => modals.close(CONFIGURE_EXPEDITED_MEETING_MODAL_ID)}
            >
              <IconX size={14} stroke={2} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            Lets the secretary mark an expedited review protocol for a board
            meeting once its reviews are in, before it is approved. After the
            meeting, the secretary can keep the review type or change it.
          </Text>
        </Stack>

        {settings.isLoading ? (
          <Group justify="center" py="md">
            <Loader size="sm" />
          </Group>
        ) : (
          <FormElements
            id="expedited_meeting_enabled"
            type="switch"
            label="Allow expedited protocols to be discussed in a board meeting"
            description="The secretary decides for each protocol whether to mark it."
            {...form.getInputProps('expedited_meeting_enabled', {
              type: 'checkbox',
            })}
          />
        )}

        <Group justify="flex-end" gap={rem(8)} w="full">
          <Button
            variant="default"
            fw={500}
            fz="caption_l"
            type="button"
            size="sm"
            onClick={() => modals.close(CONFIGURE_EXPEDITED_MEETING_MODAL_ID)}
          >
            Cancel
          </Button>
          <Button
            variant="filled"
            fw={500}
            fz="caption_l"
            type="submit"
            size="sm"
            loading={saveMutation.isPending}
          >
            Save
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function openConfigureExpeditedMeetingModal() {
  modals.open({
    modalId: CONFIGURE_EXPEDITED_MEETING_MODAL_ID,
    withCloseButton: false,
    size: rem(520),
    centered: true,
    children: <ConfigureExpeditedMeeting />,
  });
}
