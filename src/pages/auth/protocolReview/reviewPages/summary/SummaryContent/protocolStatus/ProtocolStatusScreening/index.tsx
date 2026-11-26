import { PROTOCOL_STAGES, ROLES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useRole from '@pages/auth/protocolReview/hooks/useRole';
import ProtocolStatusPendingForResubmission from '@pages/auth/protocolReview/reviewPages/components/protocolStatus/PendingForResubmission';
import ProtocolStatusUnderChairmanReview from '@pages/auth/protocolReview/reviewPages/components/protocolStatus/ProtocolStatusUnderChairmanReview';
import ProtocolStatusReviewProtocolApplication from '@pages/auth/protocolReview/reviewPages/components/protocolStatus/reviewProtocolApplication';
import ProtocolStatusRevisedSubmission from '@pages/auth/protocolReview/reviewPages/components/protocolStatus/RevisedSubmission';
import StatusCard from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/StatusCard';
import { useParams } from 'react-router-dom';
import InitialSubmissionStatusPage from './components/InitialSubmissionStatusPage';

export default function ProtocolStatusScreening() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  const [currentRole] = useRole();

  if (currentRole === ROLES.REVIEWER) {
    return <ProtocolStatusReviewProtocolApplication />;
  }

  if (
    [
      ROLES.PRINCIPAL_INVESTIGATOR,
      ROLES.CO_PRINCIPAL_INVESTIGATOR,
      ROLES.SCIENTIFIC_CONTACT_PERSON,
      ROLES.PUBLIC_CONTACT_PERSON,
      ROLES.SUPERVISOR,
    ].includes(currentRole)
  ) {
    return (
      <StatusCard
        title="Protocol Under Review"
        description="This protocol is currently undergoing ethics review or revision. No action is required from the research team at this time. Any requested revisions will be addressed solely by the submitter, and the research team will be informed of relevant updates."
      />
    );
  }

  switch (protocolData?.summary?.stage) {
    case PROTOCOL_STAGES.INITIAL_SUBMISSION:
      return (
        <>
          <InitialSubmissionStatusPage />
        </>
      );

    case PROTOCOL_STAGES.PENDING_RESUBMISSION:
      return (
        <>
          <ProtocolStatusPendingForResubmission />
        </>
      );

    case PROTOCOL_STAGES.REVISED_RESUBMISSION:
      return (
        <>
          <ProtocolStatusRevisedSubmission />
        </>
      );

    case PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW:
      return (
        <>
          <ProtocolStatusUnderChairmanReview />
        </>
      );

    default:
      return <></>;
  }
}
