import { PROTOCOL_STATUS, ROLES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { useParams } from 'react-router-dom';
import { protocolStatusMessage } from '../../../components/protocolStatus/protocolStatusMessage.constants';
import DecisionLetterView from '../components/protocolDecision/components/DecisionLetterView';
import StatusCard from '../components/StatusCard';
import ChairmanUnderReviewApprovalReviewSummary from './underReviewApprovalReviewSummary';

export default function ChairmanReviewSummary() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });

  switch (protocolData?.summary?.status) {
    case PROTOCOL_STATUS.APPROVED:
      return (
        <>
          <DecisionLetterView title="Final decision letter of this protocol" />
          <StatusCard
            title="Protocol Approved"
            description="The protocol has been approved."
          />
        </>
      );
      break;
    case PROTOCOL_STATUS.UNDER_REVIEW:
      return <ChairmanUnderReviewApprovalReviewSummary />;
      break;
    default:
      return (
        <>
          <StatusCard
            status={protocolData.summary.status}
            description={
              protocolStatusMessage[ROLES.CHAIRMAN]?.[
                protocolData?.summary?.status
              ]?.[protocolData?.summary?.stage] || ''
            }
          />
        </>
      );
      break;
  }
}
