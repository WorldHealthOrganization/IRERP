import { IResponse, IResponseError } from '@/interface/api.interface';
import { RootState } from '@/redux/store';
import useFetch from '@hooks/useFetch';
import { myIrcsQueryOption } from '@hooks/useMyIrcs';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Card,
  Group,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

const ApplicationApproveModal = () => {
  const { id } = useParams();
  const approve = useFetch<'post', IResponse<Record<string, unknown>>>(
    `/irc/${id}/approve/`,
    'post',
  );

  const currentRenewal = useSelector(
    (state: RootState) => state.renewal.currentRenewal,
  );

  const renewalApprove = useFetch<'post', IResponse<Record<string, unknown>>>(
    `/irc/renewals/${currentRenewal?.id}/action/`,
    'post',
  );

  async function handleSubmit() {
    try {
      if (currentRenewal) {
        renewalApprove.mutate(
          {
            status: 'approved',
            // approved_remarks?: string
            // reject_reason?: string
          },
          {
            onSuccess: () => {
              queryClient.refetchQueries({
                type: 'active',
              });
              queryClient.refetchQueries({
                queryKey: myIrcsQueryOption().queryKey,
              });
              modals.close('application-approve');
            },
          },
        );
      } else {
        approve.mutate(null, {
          onSuccess: () => {
            queryClient.refetchQueries({
              type: 'active',
            });
            modals.close('application-approve');
          },
        });
      }
    } catch (error) {
      toastError((error as AxiosError).response?.data as IResponseError);
    }
  }

  return (
    <Card p={'xs'} radius={'md'} bg={'white'} data-testid="approve-modal">
      <Stack gap={rem(3)}>
        <Group justify="space-between" mb={rem(4)}>
          <Text size="body_m" fw={500} data-testid="modal-title">
            Confirm Approval
          </Text>
          <ActionIcon
            data-testid="close-icon"
            variant="default"
            bg={'gray.1'}
            size={'sm'}
            onClick={() => modals.close('application-approve')}
          >
            <IconX size={16} color="gray" />
          </ActionIcon>
        </Group>
        <Text
          fw={400}
          size="caption_l"
          c={'dimmed'}
          mb={'md'}
          data-testid="approve-description-1"
        >
          You are about to approve this submission. Some details in the
          submission may not have been manually reviewed.
        </Text>
        <Text
          fw={400}
          size="caption_l"
          c={'dimmed'}
          mb={'md'}
          data-testid="approve-description-2"
        >
          Would you like to confirm your decision or review the submission
          further?
        </Text>

        <Stack gap={rem(6)}>
          <Button
            size="sm"
            fw={500}
            onClick={handleSubmit}
            loading={approve.isPending}
            data-testid="approve-button"
          >
            Approve Submission
          </Button>
          <Button
            size="sm"
            fw={500}
            variant="default"
            data-testid="review-button"
            onClick={() => {
              modals.close('application-approve');
            }}
          >
            Review Submission
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
};

export default ApplicationApproveModal;
