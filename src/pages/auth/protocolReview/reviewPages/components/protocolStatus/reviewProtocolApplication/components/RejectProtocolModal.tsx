import { PROTOCOL_REVIEWER_ROLES } from '@/constants/protocols';
import { IResponse, IResponseError } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import { ROUTEMAP } from '@/route-names';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import { protocolReviewerQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { t } from '@utils/translation';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

const schema = z.object({
  reason: z.string().min(1, { message: 'Declination reason is required' }),
});

export default function RejectProtocolModal({
  data,
  isSecretary = false,
}: {
  data?: IProtocolReviewer;
  isSecretary?: boolean;
}) {
  const navigate = useNavigate();
  const { id } = useParams<ProtocolReviewParams>();
  const [activeReview] = useProtocolActiveReview({
    queryOptions: { enabled: !isSecretary },
  });

  const form = useForm({
    initialValues: {
      reason: '',
    },
    validate: zodResolver(schema),
  });

  const url = isSecretary
    ? `/protocols/reviewers/${data?.id}/unassign/`
    : `/protocols/reviewers/${activeReview?.id}/decline/`;

  const declineProtocolMutation = useFetch<
    'post',
    IResponse<IProtocolReviewer>
  >(url, 'post');

  function handleSubmit(values: typeof form.values) {
    try {
      declineProtocolMutation.mutate(values, {
        onSuccess: () => {
          if (isSecretary) {
            queryClient.refetchQueries({
              queryKey: protocolReviewerQueryOptions(
                id as ID,
                {},
                `reviewer_role=${PROTOCOL_REVIEWER_ROLES.REVIEWER}`,
              ).queryKey,
            });
            queryClient.invalidateQueries({
              queryKey: protocolReViewQueryOptions(id as ID).queryKey,
            });
          } else {
            queryClient.refetchQueries({
              queryKey: protocolReViewQueryOptions(id as ID).queryKey,
            });
          }
          modals.close('reject-protocol-modal');
          if (!isSecretary) {
            navigate(ROUTEMAP.AUTH_ASSIGNED_PROTOCOLS_MODULE);
          }
        },
      });
    } catch (err) {
      toastError(err as IResponseError);
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        <Stack gap={0}>
          <Group justify="space-between">
            <Title order={6} fw={600}>
              {t(
                'protocolReview.statusPage.reviewApplication.rejectModal.title',
              )}
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() => modals.close('reject-protocol-modal')}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {t('protocolReview.statusPage.reviewApplication.rejectModal.desc')}
          </Text>
        </Stack>
        <Textarea
          label={t(
            'protocolReview.statusPage.reviewApplication.rejectModal.input.label',
          )}
          rows={3}
          resize="vertical"
          placeholder={t(
            'protocolReview.statusPage.reviewApplication.rejectModal.input.placeholder',
          )}
          {...form.getInputProps('reason')}
        />

        <Group justify="flex-end">
          <Button
            variant="default"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="button"
            size="sm"
            onClick={() => modals.close('reject-protocol-modal')}
          >
            {t(
              'protocolReview.statusPage.reviewApplication.rejectModal.cancelButtonLabel',
            )}
          </Button>
          <Button
            variant="filled"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="submit"
            size="sm"
            loading={declineProtocolMutation.isPending}
          >
            {t(
              'protocolReview.statusPage.reviewApplication.rejectModal.submitButtonLabel',
            )}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function handleOpenRejectProtocolModal(
  data?: IProtocolReviewer,
  isSecretary?: boolean,
) {
  modals.open({
    modalId: 'reject-protocol-modal',
    withCloseButton: false,
    size: rem(500),
    centered: true,
    children: <RejectProtocolModal data={data} isSecretary={isSecretary} />,
  });
}
