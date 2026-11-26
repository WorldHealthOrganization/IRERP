import img from '@/assets/ircReview/awaiting-admin-response.png';
import { Badge } from '@mantine/core';
import { formatDate, isValidDate } from '@utils/date.utils';
import StatusCard from '../../reviewAndApproval/reviewSummary/components/StatusCard';

/** Shown to the assistant secretary once their screening review is submitted. */
export default function AsstSecReviewSubmittedCard({
  submittedDate,
}: {
  submittedDate?: string | null;
}) {
  const submittedOn = isValidDate(submittedDate)
    ? ` on ${formatDate(submittedDate)}`
    : '';
  return (
    <StatusCard
      title="Review Submitted"
      image={img}
      description={`You have submitted your screening review${submittedOn}. The lead secretary will now go through your comments and take the next action on this protocol.`}
      additionalContent={
        <Badge color="green" variant="light" size="lg">
          Submitted
        </Badge>
      }
    />
  );
}
