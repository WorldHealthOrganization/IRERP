import {
  POST_APPROVAL_REPORT_ROUTE_TYPES,
  PROTOCOL_REVIEW_ROUTE_STEPS,
} from '@/constants/protocols';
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
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconX } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import toastError from '@utils/toastError';
import { t } from '@utils/translation';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

export default function ProtocolDeclineModal() {
  const navigate = useNavigate();
  const { id } = useParams<ProtocolReviewParams>();
  const { protocolReviewRoute, isAmendment } = useProtocolReviewUtils({
    routeProps: {
      step: PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
    },
  });

  const postApprovalRoute = createRoutePath(
    {
      id: id as string,
      reportType: POST_APPROVAL_REPORT_ROUTE_TYPES.AMENDMENT_REQUESTS,
    },
    ROUTEMAP.PROTOCOL_REVIEW_POST_APPROVAL_ROUTE,
  );

  const protocolDeclineMutation = useFetch<
    'post',
    IResponse<IProtocolReviewer>
  >(`/protocols/about/${id}/decline/`, 'post', {
    enabled: !!id,
  });

  const form = useForm({
    initialValues: {
      reason: '',
    },
    validate: zodResolver(
      z.object({
        reason: z
          .string()
          .min(1, { message: 'Declination reason is required' }),
      }),
    ),
  });

  function handleSubmit(values: typeof form.values) {
    try {
      protocolDeclineMutation.mutate(values, {
        onSuccess: () => {
          queryClient.refetchQueries({
            queryKey: protocolReViewQueryOptions(id as ID).queryKey,
          });
          modals.close('protocol-decline-modal');
          if (isAmendment) {
            navigate(postApprovalRoute);
          } else {
            navigate(protocolReviewRoute);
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
                'protocolReview.tabs.review.tabs.reviewSummary.decision.declineModal.title',
              )}
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() => modals.close('protocol-decline-modal')}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.declineModal.desc',
            )}
          </Text>
        </Stack>

        <Textarea
          rows={3}
          resize="vertical"
          label="Declination Reason"
          placeholder="Enter the reason for declining the protocol"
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
            onClick={() => modals.close('protocol-decline-modal')}
          >
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.declineModal.cancelButtonLabel',
            )}
          </Button>
          <Button
            variant="filled"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="submit"
            size="sm"
            loading={protocolDeclineMutation.isPending}
          >
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.declineModal.submitButtonLabel',
            )}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function handleOpenProtocolDeclineModal() {
  modals.open({
    modalId: 'protocol-decline-modal',
    withCloseButton: false,
    size: rem(500),
    centered: true,
    children: <ProtocolDeclineModal />,
  });
}
