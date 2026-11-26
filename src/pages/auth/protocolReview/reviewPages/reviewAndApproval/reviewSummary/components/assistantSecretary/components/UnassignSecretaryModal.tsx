import {
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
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
  Textarea,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { protocolReviewerQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { IconX } from '@tabler/icons-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

export default function UnassignSecretaryModal({
  reviewer,
}: {
  reviewer: IProtocolReviewer;
}) {
  const { id } = useParams<ProtocolReviewParams>();
  const [reason, setReason] = useState<string>('');

  const unassignAssistantSecretary = useFetch<
    'post',
    IResponse<IProtocolReviewer>
  >(`/protocols/reviewers/${reviewer.id}/unassign/`, 'post', {
    enabled: !!reviewer.id,
  });

  function handleSubmit() {
    try {
      const _payload = {
        remarks: reason,
        protocol: id,
      };
      unassignAssistantSecretary.mutate(_payload, {
        onSuccess: () => {
          modals.close('unassign-secretary-modal');
          queryClient.refetchQueries(
            protocolReviewerQueryOptions(
              id as ID,
              {
                enabled: !!id,
              },
              `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}`,
            ),
          );
          queryClient.refetchQueries(
            protocolReviewerQueryOptions(
              id as ID,
              {
                enabled: !!id,
              },
              `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}&reviewer_status=${PROTOCOL_REVIEWER_STATUS.ACCEPTED}`,
            ),
          );
        },
      });
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <>
      <Stack gap={rem(16)}>
        <Stack gap={0}>
          <Group justify="space-between">
            <Title order={6} fw={600}>
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.assistantSecretary.unassignModal.title" />
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() => modals.close('unassign-secretary-modal')}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.assistantSecretary.unassignModal.desc" />
          </Text>
        </Stack>
        <Textarea
          onChange={(e) => setReason(e.target.value)}
          value={reason}
          label="Reason"
          rows={3}
          placeholder="Enter reason here..."
        />
        <Group justify="flex-end">
          <Button
            variant="filled"
            size="sm"
            type="button"
            w="fit-content"
            onClick={() => handleSubmit()}
          >
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.assistantSecretary.unassignModal.submitButtonLabel" />
          </Button>
        </Group>
      </Stack>
    </>
  );
}

export function handleUnassignSecretaryModal(reviewer: IProtocolReviewer) {
  modals.open({
    centered: true,
    modalId: 'unassign-secretary-modal',
    withCloseButton: false,
    padding: rem(24),
    size: 'lg',
    children: <UnassignSecretaryModal reviewer={reviewer} />,
  });
}
