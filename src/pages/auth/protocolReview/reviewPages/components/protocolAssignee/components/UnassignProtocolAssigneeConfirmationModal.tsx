import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import { IResponse, IResponseError } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import Translation from '@components/Translation';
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
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useNavigate, useParams } from 'react-router-dom';

export default function UnassignProtocolAssigneeConfirmationModal() {
  const { id } = useParams<ProtocolReviewParams>();
  const navigate = useNavigate();
  const { protocolReviewRoute } = useProtocolReviewUtils({
    routeProps: {
      step: PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
    },
  });

  const unassignSecretaryQuery = useFetch<'post', IResponse<unknown>>(
    `/protocols/about/${id}/unassign`,
    'post',
  );

  function handleUnassignSecretary() {
    try {
      unassignSecretaryQuery.mutate(
        {},
        {
          onSuccess: () => {
            queryClient.refetchQueries({
              queryKey: protocolReViewQueryOptions(id as ID).queryKey,
            });
            navigate(protocolReviewRoute);
            modals.close('unassign-protocol-assignee-confirmation-modal');
          },
        },
      );
    } catch (err) {
      toastError(err as IResponseError);
    }
  }
  return (
    <>
      <Stack gap={rem(24)}>
        <Stack gap={0}>
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <Title order={6} fw={600} textWrap="wrap">
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.LS.unassignModal.title" />
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() =>
                modals.close('unassign-protocol-assignee-confirmation-modal')
              }
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="body_s" c="dimmed" fw={400} w="90%" ta="left">
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.LS.unassignModal.desc" />
          </Text>
        </Stack>

        <Group justify="flex-end">
          <Button
            variant="light"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="button"
            onClick={() =>
              modals.close('unassign-protocol-assignee-confirmation-modal')
            }
          >
            <Translation tkey="protocolReview.screeningActions.cancelLabel" />
          </Button>
          <Button
            variant="filled"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="button"
            onClick={() => handleUnassignSecretary()}
          >
            <Translation tkey="protocolReview.screeningActions.submitLabel" />
          </Button>
        </Group>
      </Stack>
    </>
  );
}

export function handleOpenUnassignProtocolAssigneeConfirmationModal() {
  modals.open({
    centered: true,
    modalId: 'unassign-protocol-assignee-confirmation-modal',
    withCloseButton: false,
    size: rem(500),
    children: <UnassignProtocolAssigneeConfirmationModal />,
  });
}
