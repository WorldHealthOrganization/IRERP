import { PROTOCOL_REVIEW_ROUTE_STEPS, ROLES } from '@/constants/protocols';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import { Button } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { usePostApprovalCommunications } from '../../../hooks/usePostApprovalCommunications';
import { usePostApprovalReviewers } from '../../../hooks/usePostApprovalReviewers';
import ReportCardFrame from '../../../layout/ReportCardFrame';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';
import AmendmentDetails from './AmendmentDetails';
export default function AmendmentCard({
  amendment,
}: {
  amendment: PostApprovalReport;
}) {
  const navigate = useNavigate();
  const { id } = useParams<ProtocolPostApprovalParams>();
  const { status, currentRole, isPureSecretaryRole } = useProtocolReviewUtils({
    protocolId: id as string,
  });
  const userId = useSelector((state: RootState) => state.user.profile?.id);

  const filters = useMemo(() => {
    if (currentRole === ROLES.REVIEWER) {
      return `reviewer=${userId}`;
    }
  }, [currentRole, userId]);

  const reviewers = usePostApprovalReviewers(
    amendment.id,
    {
      enabled: !!amendment.id,
    },
    filters,
  );

  const communications = usePostApprovalCommunications(amendment.id, {
    enabled: !!amendment.id,
  });
  return (
    <ReportCardFrame
      report={amendment}
      defaultOpen={amendment.status === 'requested'}
      body={<AmendmentDetails amendment={amendment} />}
      reviewers={reviewers?.data?.data?.results || []}
      communication={communications?.data?.data?.results || []}
      showAssignReviewerButton={false}
      metaActions={
        amendment?.status === 'requested' &&
        isPureSecretaryRole && (
          <Button
            size="sm"
            variant="filled"
            onClick={() =>
              navigate(
                getProtocolViewRoute({
                  id: id as string,
                  status,
                  step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
                }),
              )
            }
          >
            View Amendment
          </Button>
        )
      }
    />
  );
}
