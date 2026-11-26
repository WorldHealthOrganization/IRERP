import { IResponse, IResponseError } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { AUTH_PROTOCOLS_MODULE } from '@/route-names';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Alert,
  Button,
  Group,
  rem,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconInfoCircle, IconX } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import toastError from '@utils/toastError';
import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { formatIrcName } from '@utils/irc.utils';

const reRoutingFormSchema = z.object({
  assigned_irc: z.string().min(1, { message: 'IRC is required' }),
  note: z.string().min(1, { message: 'Reason is required' }),
});

type TReRoutingForm = z.infer<typeof reRoutingFormSchema>;

type TRouteIRC = {
  id: ID;
  name: string;
  district?: string | null;
  irc_status: string;
  institution: ID;
  committe: ID;
};

export default function ProtocolReRoutingConfirmationModal() {
  const navigate = useNavigate();
  const { id } = useParams<ProtocolReviewParams>();
  const { protocol, currentRole } = useProtocolReviewUtils({ protocolId: id });
  const { t } = useTranslation();

  const reRouteMutation = useFetch<'post', IResponse<unknown>>(
    `/protocols/about/${id}/reroute/`,
    'post',
  );

  const ircList = useFetch<'get', IResponse<TRouteIRC[]>>(
    `/protocols/about/${id}/ircs-for-reroute/`,
    'get',
  );

  const ircOptions = useMemo(
    () =>
      ircList.data?.data?.map((irc) => ({
        value: String(irc.id),
        label: formatIrcName(irc.name, irc.district),
      })) ?? [],
    [ircList.data?.data],
  );

  const form = useForm<TReRoutingForm>({
    initialValues: {
      assigned_irc: '',
      note: '',
    },
    validate: zodResolver(reRoutingFormSchema),
  });

  function handleSubmit(data: TReRoutingForm) {
    try {
      reRouteMutation.mutate(data, {
        onSuccess: () => {
          modals.close('protocol-re-routing-confirm-modal');
          notifications.show({
            color: 'green',
            title: 'Success!',
            message: t(
              'protocolReview.tabs.summary.protocolReRouting.successMessage',
            ),
          });
          navigate(
            AUTH_PROTOCOLS_MODULE.replace(
              ':type',
              protocol?.about?.assigned_irc as string,
            ).replace(':role', currentRole),
          );
        },
      });
    } catch (err) {
      toastError(err as IResponseError | undefined);
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap={rem(24)}>
        <Stack gap={0}>
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <Title order={6} fw={600} textWrap="wrap">
              <Translation tkey="protocolReview.tabs.summary.protocolReRouting.modalTitle" />
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() => modals.close('protocol-re-routing-confirm-modal')}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="gray.9" fw={400} w="95%" ta="left">
            <Translation tkey="protocolReview.tabs.summary.protocolReRouting.modalDesc" />
          </Text>
          <Alert
            icon={<IconInfoCircle size={16} />}
            color="blue"
            variant="light"
            p="sm"
            radius="md"
          >
            <Text fz="caption_l" c="blue.8">
              <Translation tkey="protocolReview.tabs.summary.protocolReRouting.modalNote" />
            </Text>
          </Alert>
        </Stack>

        <Stack gap="xs">
          <Select
            label={
              <Translation tkey="protocolReview.tabs.summary.protocolReRouting.modalIrcLabel" />
            }
            placeholder="Select an IRC..."
            data={ircOptions}
            searchable
            clearable
            nothingFoundMessage="No IRCs found"
            {...form.getInputProps('assigned_irc')}
          />

          <Textarea
            label={
              <Translation tkey="protocolReview.tabs.summary.protocolReRouting.modalReasonLabel" />
            }
            placeholder="Enter the reason for re-routing..."
            rows={3}
            resize="vertical"
            {...form.getInputProps('note')}
          />
        </Stack>

        <Group justify="flex-end">
          <Button
            variant="light"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="button"
            onClick={() => modals.close('protocol-re-routing-confirm-modal')}
          >
            <Translation tkey="protocolReview.tabs.summary.protocolReRouting.cancelLabel" />
          </Button>
          <Button
            variant="filled"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="submit"
          >
            <Translation tkey="protocolReview.tabs.summary.protocolReRouting.submitLabel" />
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function handleOpenProtocolReRoutingConfirmationModal() {
  modals.open({
    centered: true,
    modalId: 'protocol-re-routing-confirm-modal',
    withCloseButton: false,
    size: rem(600),
    children: <ProtocolReRoutingConfirmationModal />,
  });
}
