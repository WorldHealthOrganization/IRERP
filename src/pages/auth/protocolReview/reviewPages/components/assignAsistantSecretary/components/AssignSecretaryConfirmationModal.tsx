import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { IResponse, IResponseError } from '@/interface/api.interface';
import {
  IAssistantSecretary,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Avatar,
  Button,
  Divider,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { protocolReviewerQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

export default function AssignSecretaryConfirmationModal({
  user,
}: {
  user: IAssistantSecretary;
}) {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [remarks, setRemarks] = useState<string>(
    'Please review this protocol and provide your feedback.',
  );
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });

  const assignAssistantSecretary = useFetch<
    'post',
    IResponse<IAssistantSecretary>
  >(`/protocols/reviewers/`, 'post');

  function handleAssignSecretary() {
    const _payload = {
      reviewer_role: 'assistant_secretary',
      reviewer: user?.profile,
      protocol: id,
      submission: protocolData?.about?.active_submission,
      assign_remarks: remarks,
      status: PROTOCOL_REVIEW_STATUS.ASSIGNED,
      reviewer_status: PROTOCOL_REVIEWER_STATUS.ACCEPTED,
    };

    assignAssistantSecretary.mutate(_payload, {
      onSuccess: () => {
        notifications.show({
          title: t(
            'protocolReview.tabs.review.tabs.reviewSummary.assignSecretaryFields.successTitle',
          ),
          message: t(
            'protocolReview.tabs.review.tabs.reviewSummary.assignSecretaryFields.successMessage',
            { name: user?.fullname },
          ),
          color: 'green',
        });
        modals.close('assign-secretary-confirmation-modal');
        modals.close('assign-secretary-modal');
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
      onError: (err) => {
        toastError(err.error as IResponseError | undefined);
      },
    });
  }

  return (
    <>
      <Stack gap={rem(16)}>
        <Group justify="space-between" align="start">
          <Flex align="center" gap={rem(8)}>
            <Avatar
              src={user?.image}
              alt={user?.fullname}
              name={user?.fullname}
              size={rem(48)}
            />
            <Stack gap={0}>
              <Text fw={500} fz="body_m" truncate>
                {user?.fullname}
              </Text>
              <Text fw={400} fz="caption_m" c="dimmed" truncate>
                {user?.email}
              </Text>
            </Stack>
          </Flex>
          <ActionIcon
            variant="subtle"
            bg="gray.1"
            c="gray"
            radius="lg"
            p={rem(4)}
            onClick={() => modals.close('assign-secretary-confirmation-modal')}
          >
            <IconX size={rem(16)} />
          </ActionIcon>
        </Group>

        <Textarea
          id="remarks"
          label={t(
            'protocolReview.tabs.review.tabs.reviewSummary.assignSecretaryFields.remarks.label',
          )}
          placeholder={t(
            'protocolReview.tabs.review.tabs.reviewSummary.assignSecretaryFields.remarks.placeholder',
          )}
          rows={4}
          value={remarks}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setRemarks(e.currentTarget.value)
          }
        />

        <Divider my={rem(12)} />

        <Group justify="flex-end">
          <Button
            variant="filled"
            size="sm"
            w="fit-content"
            onClick={() => handleAssignSecretary()}
          >
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.assignSecretaryFields.submitButtonLabel',
            )}
          </Button>
        </Group>
      </Stack>
    </>
  );
}

export function handleOpenAssignSecretaryConfirmationModal(
  user: IAssistantSecretary,
) {
  modals.open({
    centered: true,
    modalId: 'assign-secretary-confirmation-modal',
    withCloseButton: false,
    size: rem(600),
    children: <AssignSecretaryConfirmationModal user={user} />,
  });
}
