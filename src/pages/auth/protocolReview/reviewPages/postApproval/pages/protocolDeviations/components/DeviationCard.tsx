import { ROLES } from '@/constants/protocols';
import { RootState } from '@/redux/store';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { usePostApprovalCommunications } from '../../../hooks/usePostApprovalCommunications';
import { usePostApprovalReviewers } from '../../../hooks/usePostApprovalReviewers';
import ReportCardFrame from '../../../layout/ReportCardFrame';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';
import DeviationDetails from './DeviationDetails';
export default function DeviationCard({
  deviation,
}: {
  deviation: PostApprovalReport;
}) {
  const [currentRole] = useRole();
  const userId = useSelector((state: RootState) => state.user.profile?.id);

  const filters = useMemo(() => {
    if (currentRole === ROLES.REVIEWER) {
      return `reviewer=${userId}`;
    }
  }, [currentRole, userId]);

  const reviewers = usePostApprovalReviewers(
    deviation.id,
    {
      enabled: !!deviation.id,
    },
    filters,
  );

  const communications = usePostApprovalCommunications(deviation.id, {
    enabled: !!deviation.id,
  });
  return (
    <ReportCardFrame
      report={deviation}
      defaultOpen={deviation.status === 'requested'}
      body={<DeviationDetails deviation={deviation} />}
      reviewers={reviewers?.data?.data?.results || []}
      communication={communications?.data?.data?.results || []}
      showAssignReviewerButton={deviation.status !== 'completed'}
    />
  );
}
