import { PROTOCOL_STAGES, PROTOCOL_STATUS } from '@/constants/protocols';
import { Stack } from '@mantine/core';
import ReviewersOverallComments from '../components/ReviewersOverallComments';
import ReviewSummaryBase from '../components/ReviewSummaryBase';
import StatusCard from '../components/StatusCard';
import useReviewSummary from '../hooks/useReviewSummary';
import RevisionRequest from './components/RevisionRequest';
import SubmitterActions from './components/SubmitterActions';

export default function SubmitterScreeningContent() {
  const { stage, status } = useReviewSummary();

  if (
    status === PROTOCOL_STATUS.INITIAL_SCREENING &&
    stage === PROTOCOL_STAGES.INITIAL_SUBMISSION
  ) {
    return (
      <StatusCard
        status={status}
        description="Your protocol has been successfully submitted and is currently under initial screening. No issues have been raised at this stage. You will be notified if additional information or clarification is required."
      />
    );
  }

  if (stage === PROTOCOL_STAGES.REVISED_RESUBMISSION) {
    return <RevisionRequest resubmitted />;
  }

  if (
    status === PROTOCOL_STATUS.UNDER_REVIEW &&
    stage === PROTOCOL_STAGES.INITIAL_SUBMISSION
  ) {
    return (
      <StatusCard
        status={status}
        description="The initial screening of your protocol has been completed. Your submission is now under review by the Institutional Review Committee (IRC). Please wait until further action or clarification is requested."
      />
    );
  }

  if (
    status === PROTOCOL_STATUS.UNDER_REVIEW &&
    stage === PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW
  ) {
    return (
      <StatusCard
        status={status}
        description="Your protocol is currently under the Chairperson’s final review. The review process will be completed once this step is finalized. Please wait until the final decision or any further instructions are communicated to you."
      />
    );
  }

  if (stage === PROTOCOL_STAGES.PENDING_RESUBMISSION) {
    return <RevisionRequest />;
  }

  return (
    <>
      <Stack>
        <ReviewSummaryBase />
        <ReviewersOverallComments />
        <SubmitterActions />
      </Stack>
    </>
  );
}
