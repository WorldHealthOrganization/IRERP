import {
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import ProtocolStatusInitialSubmission from '@pages/auth/protocolReview/reviewPages/components/protocolStatus/initialSubmission';
import { useParams } from 'react-router-dom';
import AsstSecReviewCompletedCard from '../../../../components/AsstSecReviewCompletedCard';
import AsstSecReviewSubmittedCard from '../../../../components/AsstSecReviewSubmittedCard';

export default function InitialSubmissionStatusPage() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  const { isPureSecretaryRole, isAssistantSecretaryRole } =
    useProtocolReviewUtils({
      routeProps: {
        step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
        query: 'review_submitted=true',
      },
    });
  const [protocolReviewer] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}&reviewer_status=${PROTOCOL_REVIEWER_STATUS.ACCEPTED}`,
    queryOptions: {
      enabled:
        protocolData?.summary?.status === PROTOCOL_STATUS.INITIAL_SCREENING,
    },
  });

  const isScreening =
    protocolData?.summary?.status === PROTOCOL_STATUS.INITIAL_SCREENING;
  const [activeReview] = useProtocolActiveReview({
    queryOptions: { enabled: !!id && isScreening && isAssistantSecretaryRole },
  });

  // The assistant secretary's own view once they have submitted their review.
  if (
    isScreening &&
    isAssistantSecretaryRole &&
    activeReview?.status === PROTOCOL_REVIEW_STATUS.COMPLETED
  ) {
    return (
      <AsstSecReviewSubmittedCard
        submittedDate={activeReview.review_submitted_date}
      />
    );
  }

  const isReviewCompletedByAst =
    protocolData?.summary?.status === PROTOCOL_STATUS.INITIAL_SCREENING &&
    isPureSecretaryRole &&
    protocolReviewer.length > 0 &&
    protocolReviewer[0]?.status === PROTOCOL_REVIEW_STATUS.COMPLETED;

  if (isReviewCompletedByAst) {
    return <AsstSecReviewCompletedCard />;
  }

  return (
    <>
      <ProtocolStatusInitialSubmission />
    </>
  );
}
