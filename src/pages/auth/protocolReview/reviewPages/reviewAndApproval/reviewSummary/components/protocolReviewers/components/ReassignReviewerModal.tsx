import { PROTOCOL_REVIEWER_ROLES } from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import useFetch from '@hooks/useFetch';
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
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { protocolReviewerQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { IconX } from '@tabler/icons-react';
import { toastApiError } from '@utils/api.utils';
import { useParams } from 'react-router-dom';

export default function ReassignReviewerModal({
  data,
}: {
  data: IProtocolReviewer;
}) {
  const { id } = useParams<ProtocolReviewParams>();

  const reassignMutation = useFetch<'post', IResponse<IProtocolReviewer>>(
    `/protocols/reviewers/${data?.id}/reassign-for-resubmission/`,
    'post',
    {
      enabled: !!data?.id,
    },
  );

  function handleSubmit() {
    try {
      reassignMutation.mutate(
        {},
        {
          onSuccess: () => {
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
            notifications.show({
              title: 'Success',
              message: `Protocol has been successfully reassigned to ${data?.reviewer_name} for review.`,
              color: 'green',
            });
            modals.close('reassign-reviewer-modal');
          },
          onError: (error) => toastApiError(error),
        },
      );
    } catch (error) {
      toastApiError(error);
    }
  }

  return (
    <Stack gap={rem(16)}>
      <Group justify="space-between" align="start">
        <Flex align="center" gap={rem(8)}>
          <Avatar
            src={data?.reviewer_img}
            alt={data?.reviewer_name}
            name={data?.reviewer_name}
            size={rem(48)}
          />
          <Stack gap={0}>
            <Text fw={500} fz="body_m" truncate>
              {data?.reviewer_name}
            </Text>
            <Text fw={400} fz="caption_m" c="dimmed" truncate>
              {data?.reviewer_email}
            </Text>
          </Stack>
        </Flex>
        <ActionIcon
          variant="subtle"
          bg="gray.1"
          c="gray"
          radius="lg"
          p={rem(4)}
          onClick={() => modals.close('reassign-reviewer-modal')}
        >
          <IconX size={rem(16)} />
        </ActionIcon>
      </Group>

      <Text fz="caption_l" c="dimmed">
        Reassigning <b>{data?.reviewer_name}</b> to this protocol will allow
        them to submit a new review. They will be notified via in-app
        notification and email once reassigned.
      </Text>

      <Divider my={rem(12)} />

      <Group justify="flex-end">
        <Button
          variant="default"
          size="sm"
          w="fit-content"
          onClick={() => modals.close('reassign-reviewer-modal')}
        >
          Cancel
        </Button>
        <Button
          variant="filled"
          size="sm"
          w="fit-content"
          loading={reassignMutation.isPending}
          onClick={() => handleSubmit()}
        >
          Reassign
        </Button>
      </Group>
    </Stack>
  );
}

export function handleOpenReassignReviewerModal(data: IProtocolReviewer) {
  modals.open({
    modalId: 'reassign-reviewer-modal',
    withCloseButton: false,
    size: rem(500),
    centered: true,
    children: <ReassignReviewerModal data={data} />,
  });
}
