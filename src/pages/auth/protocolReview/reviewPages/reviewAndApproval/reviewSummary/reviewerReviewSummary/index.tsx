import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import { Stack } from '@mantine/core';
import CommentListSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/reviewAndApprovalSkeletons.tsx/CommentListSkeleton';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { isEmptyArray } from '@utils/array.utils';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import ProtocolStatusReviewProtocolApplication from '../../../components/protocolStatus/reviewProtocolApplication';
import ReviewerAcceptedStatus from './components/ReviewerAcceptedStatus';
import ReviewerAssignedStatus from './components/ReviewerAssignedStatus';
import ReviewerCommentsSummary from './components/ReviewerCommentsSummary';
import ReviewerProtocolDecision from './components/ReviewerProtocolDecision';

export default function ReviewerReviewSummary() {
  const [activeReview] = useProtocolActiveReview();
  const isProtocolAccepted =
    activeReview?.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED;
  const isReviewRequestPending =
    activeReview?.reviewer_status === PROTOCOL_REVIEWER_STATUS.INVITED;
  const { id } = useParams<ProtocolReviewParams>();
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const filters = `created_by=${userId}`;
  const [comments, { isLoading }] = useProtocolComments(id as ID, {
    filters,
  });

  if (isLoading) {
    return (
      <>
        <CommentListSkeleton />
      </>
    );
  }

  return (
    <>
      <Stack>
        {/* !TODO: Might needed in future */}
        {/* <ReviewTypeSelectedComponent /> */}
        {isProtocolAccepted &&
          (!isEmptyArray(comments) ||
          activeReview?.status === PROTOCOL_REVIEW_STATUS.COMPLETED ? (
            <ReviewerCommentsSummary assignment={<ReviewerAssignedStatus />} />
          ) : (
            <>
              <ReviewerAssignedStatus />
              <ReviewerProtocolDecision />
              {activeReview?.status === PROTOCOL_REVIEW_STATUS.ASSIGNED && (
                <ReviewerAcceptedStatus />
              )}
            </>
          ))}
        {isReviewRequestPending && <ProtocolStatusReviewProtocolApplication />}
      </Stack>
    </>
  );
}
