import {
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { IResponse, IResponseError } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { protocolActiveReviewQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { t } from '@utils/translation';
import { useNavigate, useParams } from 'react-router-dom';

export default function AcceptProtocolModal({
  reviewerId,
}: {
  reviewerId: ID;
}) {
  const navigate = useNavigate();
  const { id } = useParams<ProtocolReviewParams>();

  const unassignAssistantSecretary = useFetch<
    'patch',
    IResponse<IProtocolReviewer>
  >(`/protocols/reviewers/${reviewerId}/`, 'patch', {
    enabled: !!reviewerId,
  });
  const { protocolReviewRoute } = useProtocolReviewUtils({
    routeProps: {
      step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
    },
  });

  function handleSubmit() {
    try {
      const _payload = {
        reviewer_status: PROTOCOL_REVIEWER_STATUS.ACCEPTED,
      };
      unassignAssistantSecretary.mutate(_payload, {
        onSuccess: () => {
          queryClient.refetchQueries({
            queryKey: protocolActiveReviewQueryOptions(id as ID).queryKey,
          });
          queryClient.refetchQueries({
            queryKey: protocolReViewQueryOptions(id as ID).queryKey,
          });
          modals.close('accept-protocol-modal');
          navigate(protocolReviewRoute);
        },
      });
    } catch (err) {
      toastError(err as IResponseError);
    }
  }

  return (
    <>
      <Stack>
        <Stack gap={0}>
          <Group justify="space-between">
            <Title order={6} fw={600}>
              {t(
                'protocolReview.statusPage.reviewApplication.acceptModal.title',
              )}
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() => modals.close('accept-protocol-modal')}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {t('protocolReview.statusPage.reviewApplication.acceptModal.desc')}
          </Text>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {t(
              'protocolReview.statusPage.reviewApplication.acceptModal.subDesc',
            )}
          </Text>
        </Stack>

        <Group justify="flex-end">
          <Button
            variant="default"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="button"
            size="sm"
            onClick={() => modals.close('accept-protocol-modal')}
          >
            {t(
              'protocolReview.statusPage.reviewApplication.acceptModal.cancelButtonLabel',
            )}
          </Button>
          <Button
            variant="filled"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="button"
            size="sm"
            onClick={() => handleSubmit()}
          >
            {t(
              'protocolReview.statusPage.reviewApplication.acceptModal.submitButtonLabel',
            )}
          </Button>
        </Group>
      </Stack>
    </>
  );
}

export function handleOpenAcceptProtocolModal(reviewerId: ID) {
  modals.open({
    modalId: 'accept-protocol-modal',
    withCloseButton: false,
    size: rem(500),
    centered: true,
    children: <AcceptProtocolModal reviewerId={reviewerId} />,
  });
}
