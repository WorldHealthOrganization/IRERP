import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import { IListReponse, IResponse } from '@/interface/api.interface';
import HoverButton from '@components/HoverButton';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { Box, rem, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconArrowRight } from '@tabler/icons-react';
import { postApprovalReportsQueryOptions } from '../../../hooks/usePostApprovalReports';
import {
  PostApprovalReport,
  SAEParticipant,
} from '../../../protocolPostApproval.interface';

export default function RequestSAEAction({ sae }: { sae: PostApprovalReport }) {
  const requestSAEMutation = useFetch<'patch', IResponse<unknown>>(
    `/protocols/actionable-reports/${sae.id}/`,
    'patch',
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          queryKey: postApprovalReportsQueryOptions(
            POST_APPROVAL_REPORT_TYPES.SAE_REPORT,
          ).queryKey,
        });
        queryClient.refetchQueries(
          postApprovalReportsQueryOptions(
            POST_APPROVAL_REPORT_TYPES.SAE_REPORT,
            {
              filters: `status=requested`,
            },
          ),
        );
        queryClient.refetchQueries(
          postApprovalReportsQueryOptions(
            POST_APPROVAL_REPORT_TYPES.SAE_REPORT,
            {
              filters: `status=draft`,
            },
          ),
        );
      },
    },
  );

  const participants = useFetch<'get', IListReponse<SAEParticipant>>(
    `/protocols/sae-participants/`,
    'get',
    {},
    `actionable_report=${sae.id}`,
  );
  const disabled =
    Array.isArray(participants.data?.data?.results) &&
    participants.data?.data?.results?.length === 0;

  if (sae.status !== 'draft') {
    return;
  }

  function handleOpenSaeConfirmModal() {
    modals.openConfirmModal({
      title: (
        <Title order={6} fw={600}>
          Submit SAE Request
        </Title>
      ),
      centered: true,
      children: (
        <Box>
          <Text fz="caption_l" fw={400}>
            Are you sure you want to submit an SAE request? After submitting the
            SAE request, you will not be able to add more participants.
          </Text>
        </Box>
      ),
      labels: { confirm: 'Yes, Proceed', cancel: 'Cancel' },
      onConfirm: () => {
        requestSAEMutation.mutate({
          status: 'requested',
        });
      },
    });
  }

  return (
    <>
      <HoverButton
        label="Request SAE"
        disabled={disabled}
        hoverText="Please add atleast one participant to request SAE."
        buttonProps={{
          onClick: () => handleOpenSaeConfirmModal(),
          size: 'xs',
          fz: 'caption_m',
          rightSection: <IconArrowRight size={16} />,
        }}
        hoverCardProps={{
          width: rem(200),
        }}
      />
    </>
  );
}
