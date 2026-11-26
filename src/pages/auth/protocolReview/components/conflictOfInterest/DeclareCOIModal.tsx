import { IResponse, IResponseError } from '@/interface/api.interface';
import {
  ICOIOptions,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import { AUTH_PROTOCOLS_MODULE } from '@/route-names';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Alert,
  Button,
  Group,
  Loader,
  rem,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconInfoCircle, IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useNavigate, useParams } from 'react-router-dom';

const MODAL_ID = 'declare-coi-modal';
const TKEY = 'protocolReview.tabs.summary.conflictOfInterest';

type TDeclareCOIForm = {
  reason: string;
  designated_id: string;
};

type TDeclareCOIPayload = {
  reason: string;
  designated_id?: number;
  route_to_erb?: boolean;
};

export default function DeclareCOIModal() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const { protocol, currentRole } = useProtocolReviewUtils({ protocolId: id });

  const options = useFetch<'get', IResponse<ICOIOptions>>(
    `/protocols/about/${id}/coi-options/`,
    'get',
  );
  const declareMutation = useFetch<'post', TDeclareCOIPayload>(
    `/protocols/about/${id}/declare-coi/`,
    'post',
  );

  const members = options.data?.data?.members ?? [];
  const erb = options.data?.data?.erb ?? null;
  const routeToErb = !members.length && !!erb;
  const canSubmit = members.length > 0 || routeToErb;

  const form = useForm<TDeclareCOIForm>({
    initialValues: { reason: '', designated_id: '' },
    validate: {
      reason: (value) => (value.trim() ? null : t(`${TKEY}.reasonRequired`)),
      designated_id: (value) =>
        routeToErb || value ? null : t(`${TKEY}.memberRequired`),
    },
  });

  function handleSuccess() {
    modals.close(MODAL_ID);
    notifications.show({
      color: 'green',
      title: 'Success!',
      message: t(`${TKEY}.${routeToErb ? 'routedMessage' : 'successMessage'}`),
    });
    if (routeToErb) {
      navigate(
        AUTH_PROTOCOLS_MODULE.replace(
          ':type',
          protocol?.about?.assigned_irc as string,
        ).replace(':role', currentRole),
      );
      return;
    }
    queryClient.invalidateQueries({
      queryKey: protocolReViewQueryOptions(id as ID).queryKey,
    });
  }

  function handleSubmit(values: TDeclareCOIForm) {
    const payload: TDeclareCOIPayload = routeToErb
      ? { reason: values.reason, route_to_erb: true }
      : { reason: values.reason, designated_id: Number(values.designated_id) };
    declareMutation.mutate(payload, {
      onSuccess: handleSuccess,
      onError: (err) => toastError(err as unknown as IResponseError),
    });
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap={rem(24)}>
        <Stack gap="xs">
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <Title order={6} fw={600} textWrap="wrap">
              <Translation tkey={`${TKEY}.modalTitle`} />
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() => modals.close(MODAL_ID)}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="gray.9" fw={400}>
            <Translation tkey={`${TKEY}.modalDesc`} />
          </Text>
          <Alert
            icon={<IconInfoCircle size={16} />}
            color="blue"
            variant="light"
            p="sm"
            radius="md"
          >
            <Text fz="caption_l" c="blue.8">
              <Translation tkey={`${TKEY}.modalNote`} />
            </Text>
          </Alert>
        </Stack>

        <Stack gap="xs">
          <Textarea
            label={<Translation tkey={`${TKEY}.modalReasonLabel`} />}
            placeholder={t(`${TKEY}.modalReasonPlaceholder`)}
            rows={3}
            resize="vertical"
            withAsterisk
            {...form.getInputProps('reason')}
          />
          {options.isLoading && <Loader size="sm" />}
          {members.length > 0 && (
            <Select
              label={<Translation tkey={`${TKEY}.modalMemberLabel`} />}
              placeholder={t(`${TKEY}.modalMemberPlaceholder`)}
              data={members.map((member) => ({
                value: String(member.id),
                label: `${member.fullname} (${member.role_display})`,
              }))}
              searchable
              withAsterisk
              {...form.getInputProps('designated_id')}
            />
          )}
          {!options.isLoading && !members.length && (
            <Alert color="orange" variant="light" p="sm" radius="md">
              <Text fz="caption_l" c="orange.9">
                {erb ? (
                  <Translation
                    tkey={`${TKEY}.modalErbNote`}
                    options={{ erb: erb.name }}
                  />
                ) : (
                  <Translation tkey={`${TKEY}.modalNoEligible`} />
                )}
              </Text>
            </Alert>
          )}
        </Stack>

        <Group justify="flex-end">
          <Button
            variant="light"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="button"
            onClick={() => modals.close(MODAL_ID)}
          >
            <Translation tkey={`${TKEY}.cancelLabel`} />
          </Button>
          <Button
            variant="filled"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="submit"
            disabled={!canSubmit}
            loading={declareMutation.isPending}
          >
            <Translation
              tkey={`${TKEY}.${routeToErb ? 'routeLabel' : 'submitLabel'}`}
            />
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function handleOpenDeclareCOIModal() {
  modals.open({
    centered: true,
    modalId: MODAL_ID,
    withCloseButton: false,
    size: rem(600),
    children: <DeclareCOIModal />,
  });
}
