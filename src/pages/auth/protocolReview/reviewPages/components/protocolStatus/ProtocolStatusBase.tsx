import completeImage from '@/assets/ircReview/global-summary.png';
import rejectImage from '@/assets/ircReview/submission-review.png';
import { PROTOCOL_STATUS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { useParams } from 'react-router-dom';
import StatusCard from '../../reviewAndApproval/reviewSummary/components/StatusCard';
import ProtocolWithdrawnStatusCard from './ProtocolWithdrawnStatusCard';

interface ProtocolStatusBaseProps {
  screeningContent: React.ReactNode;
  approvedContent?: React.ReactNode;
}

export default function ProtocolStatusBase({
  screeningContent,
  approvedContent,
}: ProtocolStatusBaseProps) {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });

  switch (protocolData?.summary?.status) {
    case PROTOCOL_STATUS.INITIAL_SCREENING:
    case PROTOCOL_STATUS.UNDER_REVIEW:
      return screeningContent;

    case PROTOCOL_STATUS.APPROVED:
      return (
        approvedContent ?? (
          <StatusCard
            title="Protocol Approved"
            description="Your protocol has been approved."
          />
        )
      );

    case PROTOCOL_STATUS.SUSPENDED:
      return (
        <StatusCard
          image={rejectImage}
          title="Protocol Suspended"
          description="The protocol has been suspended."
        />
      );

    case PROTOCOL_STATUS.TERMINATED:
      return (
        <StatusCard
          image={rejectImage}
          title="Protocol Terminated"
          description="The protocol has been terminated."
        />
      );

    case PROTOCOL_STATUS.WITHDRAWN:
      return <ProtocolWithdrawnStatusCard />;

    case PROTOCOL_STATUS.REJECTED:
      return (
        <StatusCard
          image={rejectImage}
          title="Protocol Rejected"
          description="The protocol has been rejected."
        />
      );

    case PROTOCOL_STATUS.COMPLETED:
      return (
        <StatusCard
          image={completeImage}
          title="Protocol Completed"
          description="The protocol has been completed."
        />
      );

    default:
      break;
  }
}
