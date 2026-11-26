import { ROLES } from '@/constants/protocols';
import { RootState } from '@/redux/store';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { usePostApprovalCommunications } from '../../../hooks/usePostApprovalCommunications';
import { usePostApprovalReviewers } from '../../../hooks/usePostApprovalReviewers';
import ReportCardFrame from '../../../layout/ReportCardFrame';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';
import ProgressReportDetails from './ProgressReportDetails';
export default function ProgressReportsCard({
  progressReport,
}: {
  progressReport: PostApprovalReport;
}) {
  const [currentRole] = useRole();
  const userId = useSelector((state: RootState) => state.user.profile?.id);

  const filters = useMemo(() => {
    if (currentRole === ROLES.REVIEWER) {
      return `reviewer=${userId}`;
    }
  }, [currentRole, userId]);

  const reviewers = usePostApprovalReviewers(
    progressReport.id,
    {
      enabled: !!progressReport.id,
    },
    filters,
  );

  const communications = usePostApprovalCommunications(progressReport.id, {
    enabled: !!progressReport.id,
  });

  return (
    <ReportCardFrame
      report={progressReport}
      defaultOpen={progressReport.status === 'requested'}
      body={<ProgressReportDetails progressReport={progressReport} />}
      reviewers={reviewers?.data?.data?.results || []}
      communication={communications?.data?.data?.results || []}
      showAssignReviewerButton={progressReport.status !== 'completed'}
    />
  );
}
