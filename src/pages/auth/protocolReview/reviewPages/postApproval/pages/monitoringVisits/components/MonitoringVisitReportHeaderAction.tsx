import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolPostApprovalParams,
} from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { Button, Group, Skeleton } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useParams } from 'react-router-dom';
import { usePostApprovalUtils } from '../../../hooks/usePostApprovalUtils';

export default function MonitoringVisitReportHeaderAction() {
  const { id } = useParams<ProtocolPostApprovalParams>();

  const protocolApproveMutation = useFetch<
    'post',
    IResponse<IProtocolReviewer>
  >(`/protocols/about/${id}/mark-for-meeting/`, 'post', {
    enabled: !!id,
  });

  const handleMarkForVisit = () => {
    protocolApproveMutation.mutate(
      {
        type: 'visit',
      },
      {
        onSuccess: () => {
          queryClient.refetchQueries({
            queryKey: protocolReViewQueryOptions(id as ID).queryKey,
          });
          queryClient.refetchQueries({
            queryKey: ['/protocols/meetings/', `protocol=${id}&type=visit`],
          });
          notifications.show({
            color: 'green',
            message: 'Protocols have been marked for monitoring visit',
          });
        },
      },
    );
  };

  const { canSubmitPostApprovalRequest, isLoading } = usePostApprovalUtils(
    POST_APPROVAL_REPORT_TYPES.MONITORING_VISIT,
    {
      queryOptions: {
        enabled: false,
      },
    },
  );

  if (isLoading) {
    return <Skeleton height={35} width={190} />;
  }

  if (!canSubmitPostApprovalRequest) {
    return;
  }

  return (
    <Group align="flex-start">
      <Button type="button" onClick={handleMarkForVisit} size="sm">
        Mark this Protocol for Monitoring Visit
      </Button>
    </Group>
  );
}
