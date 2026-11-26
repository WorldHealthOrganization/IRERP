import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import StatusCard from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/StatusCard';
import { useParams } from 'react-router-dom';
import AmendmentRequestStatus from './components/AmendmentRequestStatus';
import PostApprovalReviewRequests from './components/PostApprovalReviewRequests';

export default function ProtocolStatusApproved() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  const { isReviewerRole } = useProtocolReviewUtils({});

  return (
    <>
      {isReviewerRole ? (
        <PostApprovalReviewRequests />
      ) : protocolData?.summary?.is_amendment ? (
        <>
          <AmendmentRequestStatus />
        </>
      ) : (
        <StatusCard
          title="Protocol Approved"
          description="The protocol has been approved."
        />
      )}
    </>
  );
}
