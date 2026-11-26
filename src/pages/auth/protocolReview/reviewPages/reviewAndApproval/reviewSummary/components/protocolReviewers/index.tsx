import {
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Button, rem, Stack } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import ReviewerProfileWrapperSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/reviewAndApprovalSkeletons.tsx/ReviewerProfileWrapperSkeleton';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import ReviewerProfileWrapper from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/ReviewerProfileWrapper';
import { useParams } from 'react-router-dom';

import ReviewerDetails from './components/ReviewerDetails';
import ReviewerProfileAction from './components/ReviewerProfileAction';

export default function ProtocolReviewers({
  reviewerRole,
}: {
  reviewerRole?: PROTOCOL_REVIEWER_ROLES;
  isAssistantSecretary?: boolean;
}) {
  const { type } = useParams<ProtocolReviewParams>();
  const isScreening = type === PROTOCOL_FORM_SUBMISSION_TYPE.SCREENING;
  const reviewerRoleFilter = reviewerRole
    ? `reviewer_role=${reviewerRole}`
    : undefined;
  const reviewerFilter =
    reviewerRoleFilter ??
    (isScreening
      ? `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}`
      : `reviewer_role=${PROTOCOL_REVIEWER_ROLES.REVIEWER}`);
  const [protocolReviewers, { isLoading, isPending }] = useProtocolReviewer({
    filters: reviewerFilter,
  });
  const [opened, { toggle }] = useDisclosure(false);

  return (
    <Stack gap={rem(8)}>
      {isLoading || isPending ? (
        <ReviewerProfileWrapperSkeleton />
      ) : (
        <Stack gap={rem(8)}>
          {protocolReviewers
            .sort((a) =>
              a.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED ? -1 : 1,
            )
            .slice(0, opened ? protocolReviewers.length : 1)
            .map((a, i) => (
              <ReviewerProfileWrapper
                data={a}
                profileAction={<ReviewerProfileAction data={a} />}
                key={i}
              >
                <>
                  <ReviewerDetails data={a} />
                </>
              </ReviewerProfileWrapper>
            ))}
          {protocolReviewers.length > 1 && (
            <Button variant="subtle" c="blue.7" size="xs" onClick={toggle}>
              {opened ? 'Show Less' : 'Show All'}
            </Button>
          )}
        </Stack>
      )}
    </Stack>
  );
}
