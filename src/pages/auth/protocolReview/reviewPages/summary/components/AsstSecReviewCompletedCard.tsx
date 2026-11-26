import img from '@/assets/ircReview/awaiting-admin-response.png';
import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import { Button } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconArrowRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import StatusCard from '../../reviewAndApproval/reviewSummary/components/StatusCard';

export default function AsstSecReviewCompletedCard({
  title = 'Initial Submission',
  description = 'The Assistant Secretary has completed the review and submitted their comments. Please review the feedback provided by the assistant secretary that require further attention. Click the “View Feedback” button to open the detailed feedback.',
}: {
  title?: string;
  description?: string;
}) {
  const navigate = useNavigate();
  const { protocolReviewRoute } = useProtocolReviewUtils({
    routeProps: {
      step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
      query: 'review_submitted=true',
    },
  });

  return (
    <StatusCard
      title={title}
      image={img}
      description={description}
      additionalContent={
        <Button
          type="button"
          size="sm"
          rightSection={<IconArrowRight size={16} color="white" />}
          onClick={() => navigate(protocolReviewRoute)}
        >
          Review Feedback
        </Button>
      }
    />
  );
}
