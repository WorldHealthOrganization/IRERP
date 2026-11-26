import {
  POST_APPROVAL_REPORT_ROUTE_TYPES,
  POST_APPROVAL_REPORT_TYPES,
} from '@/constants/protocols';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import { ROUTEMAP } from '@/route-names';
import Translation from '@components/Translation';
import { Button, Group, Skeleton } from '@mantine/core';
import { createRoutePath } from '@utils/route.utils';
import { useNavigate, useParams } from 'react-router-dom';
import { usePostApprovalUtils } from '../../../hooks/usePostApprovalUtils';

export default function ProgressReportsHeaderAction() {
  const navigate = useNavigate();
  const { id } = useParams<ProtocolPostApprovalParams>();
  const { canSubmitPostApprovalRequest, isLoading } = usePostApprovalUtils(
    POST_APPROVAL_REPORT_TYPES.PROGRESS_REPORT,
  );

  if (isLoading) {
    return <Skeleton height={35} width={190} />;
  }

  if (!canSubmitPostApprovalRequest) {
    return;
  }
  return (
    <Group>
      <Button
        size="sm"
        type="button"
        variant="filled"
        onClick={() =>
          navigate(
            createRoutePath(
              {
                id: id as string,
                reportType: POST_APPROVAL_REPORT_ROUTE_TYPES.PROGRESS_REPORTS,
              },
              ROUTEMAP.PROTOCOL_REVIEW_POST_APPROVAL_FORM_ROUTE,
            ),
          )
        }
      >
        <Translation tkey="postApproval.progressReports.submissionBtnLabel" />
      </Button>
    </Group>
  );
}
