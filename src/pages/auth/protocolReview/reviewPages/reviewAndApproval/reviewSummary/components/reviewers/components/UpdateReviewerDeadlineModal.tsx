import { PROTOCOL_REVIEWER_ROLES } from '@/constants/protocols';
import { IResponse, IResponseError } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import FormElements from '@components/Form/Elements';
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
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { protocolReviewerQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

export default function UpdateReviewerDeadlineModal({
  data,
}: {
  data: IProtocolReviewer;
}) {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [deadline, setDeadline] = useState<string | undefined>(undefined);

  const updateReviewerDeadlineMutation = useFetch<
    'patch',
    IResponse<IProtocolReviewer>
  >(`/protocols/reviewers/${data?.id}/`, 'patch', {
    enabled: !!data?.id,
  });

  function handleSubmit() {
    try {
      const _payload = {
        deadline: deadline,
      };
      updateReviewerDeadlineMutation.mutate(_payload, {
        onSuccess: () => {
          queryClient.refetchQueries({
            queryKey: protocolReviewerQueryOptions(
              id as ID,
              {
                enabled: !!id,
              },
              `reviewer_role=${PROTOCOL_REVIEWER_ROLES.REVIEWER}`,
            ).queryKey,
          });
          modals.close('update-reviewer-deadline-modal');
        },
      });
    } catch (err) {
      toastError(err as IResponseError);
    }
  }

  return (
    <>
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
            onClick={() => modals.close('update-reviewer-deadline-modal')}
          >
            <IconX size={rem(16)} />
          </ActionIcon>
        </Group>

        <FormElements
          type="date"
          id="deadline"
          label={t(
            'protocolReview.tabs.review.tabs.reviewSummary.reviewer.updateDeadlineModal.inputLabel',
          )}
          min={data?.deadline}
          value={deadline}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setDeadline(e.target.value)
          }
        />

        <Divider my={rem(12)} />

        <Group justify="flex-end">
          <Button
            variant="default"
            size="sm"
            w="fit-content"
            onClick={() => modals.close('update-reviewer-deadline-modal')}
          >
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.reviewer.updateDeadlineModal.cancelButtonLabel',
            )}
          </Button>
          <Button
            variant="filled"
            size="sm"
            w="fit-content"
            onClick={() => handleSubmit()}
          >
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.reviewer.updateDeadlineModal.confirmButtonLabel',
            )}
          </Button>
        </Group>
      </Stack>
    </>
  );
}
export function handleOpenUpdateReviewerDeadlineModal(data: IProtocolReviewer) {
  modals.open({
    modalId: 'update-reviewer-deadline-modal',
    withCloseButton: false,
    size: rem(500),
    centered: true,
    children: <UpdateReviewerDeadlineModal data={data} />,
  });
}
