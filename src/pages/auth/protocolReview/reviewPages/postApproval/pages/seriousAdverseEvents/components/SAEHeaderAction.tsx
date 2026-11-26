import {
  POST_APPROVAL_REPORT_ROUTE_TYPES,
  POST_APPROVAL_REPORT_TYPES,
} from '@/constants/protocols';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import { ROUTEMAP } from '@/route-names';
import { Button, Group, Skeleton } from '@mantine/core';
import { createRoutePath } from '@utils/route.utils';
import { useNavigate, useParams } from 'react-router-dom';
import { usePostApprovalReports } from '../../../hooks/usePostApprovalReports';
import { usePostApprovalUtils } from '../../../hooks/usePostApprovalUtils';

export default function SAEHeaderAction() {
  const navigate = useNavigate();
  const { id } = useParams<ProtocolPostApprovalParams>();
  const { canSubmitPostApprovalRequest, isLoading } = usePostApprovalUtils(
    POST_APPROVAL_REPORT_TYPES.SAE_REPORT,
  );
  const [reportData, { isLoading: isLoadingReports }] = usePostApprovalReports(
    POST_APPROVAL_REPORT_TYPES.SAE_REPORT,
    {
      filters: `status=draft`,
    },
  );

  if (isLoading || isLoadingReports) {
    return <Skeleton height={35} width={190} />;
  }

  if (!canSubmitPostApprovalRequest || reportData?.length) {
    return;
  }

  return (
    <Group>
      <Button
        size="sm"
        type="button"
        onClick={() =>
          navigate(
            createRoutePath(
              {
                id: id as string,
                reportType:
                  POST_APPROVAL_REPORT_ROUTE_TYPES.SERIOUS_ADVERSE_EVENTS,
              },
              ROUTEMAP.PROTOCOL_REVIEW_POST_APPROVAL_FORM_ROUTE,
            ),
          )
        }
      >
        Draft New SAE
      </Button>
    </Group>
  );
}
