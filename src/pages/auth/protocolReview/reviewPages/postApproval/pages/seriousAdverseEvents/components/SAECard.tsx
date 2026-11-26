import { ROLES } from '@/constants/protocols';
import { RootState } from '@/redux/store';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { usePostApprovalCommunications } from '../../../hooks/usePostApprovalCommunications';
import { usePostApprovalReviewers } from '../../../hooks/usePostApprovalReviewers';
import ReportCardFrame from '../../../layout/ReportCardFrame';
import { PostApprovalReport } from '../../../protocolPostApproval.interface';
import RequestSAEAction from './RequestSAEAction';
import SAEDetails from './SAEDetails';
export default function SAECard({ sae }: { sae: PostApprovalReport }) {
  const [currentRole] = useRole();
  const userId = useSelector((state: RootState) => state.user.profile?.id);

  const filters = useMemo(() => {
    if (currentRole === ROLES.REVIEWER) {
      return `reviewer=${userId}`;
    }
  }, [currentRole, userId]);

  const reviewers = usePostApprovalReviewers(
    sae.id,
    {
      enabled: !!sae.id,
    },
    filters,
  );

  const communications = usePostApprovalCommunications(sae.id, {
    enabled: !!sae.id,
  });
  return (
    <ReportCardFrame
      report={sae}
      defaultOpen={['requested', 'draft'].includes(sae.status)}
      body={<SAEDetails sae={sae} />}
      reviewers={reviewers?.data?.data?.results || []}
      communication={communications?.data?.data?.results || []}
      showAssignReviewerButton={sae.status !== 'completed'}
      metaActions={<RequestSAEAction sae={sae} />}
    />
  );
}
