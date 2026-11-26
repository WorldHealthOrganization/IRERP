import { ROLES } from '@/constants/protocols';
import { RootState } from '@/redux/store';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { usePostApprovalCommunications } from '../../../hooks/usePostApprovalCommunications';
import { usePostApprovalReviewers } from '../../../hooks/usePostApprovalReviewers';
import ReportCardFrame from '../../../layout/ReportCardFrame';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';
import FinalReportDetails from './FinalReportDetails';
export default function FinalReportCard({
  finalReport,
}: {
  finalReport: PostApprovalReport;
}) {
  const [currentRole] = useRole();
  const userId = useSelector((state: RootState) => state.user.profile?.id);

  const filters = useMemo(() => {
    if (currentRole === ROLES.REVIEWER) {
      return `reviewer=${userId}`;
    }
  }, [currentRole, userId]);

  const reviewers = usePostApprovalReviewers(
    finalReport.id,
    {
      enabled: !!finalReport.id,
    },
    filters,
  );

  const communications = usePostApprovalCommunications(finalReport.id, {
    enabled: !!finalReport.id,
  });
  return (
    <ReportCardFrame
      report={finalReport}
      defaultOpen={finalReport.status === 'requested'}
      body={<FinalReportDetails finalReport={finalReport} />}
      reviewers={reviewers?.data?.data?.results || []}
      communication={communications?.data?.data?.results || []}
      showAssignReviewerButton={finalReport.status !== 'completed'}
    />
  );
}
