import {
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import useOverallComment from '@pages/auth/protocolReview/hooks/useOverallComment';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { formatDate, isBeforeDate } from '@utils/date.utils';
import { useSelector } from 'react-redux';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  COMMENTER_PARAM,
  REVIEW_TAB_PARAM,
  REVIEWER_COMMENTS_TAB,
} from '../../../../reviewerComments/constants';
import {
  countComments,
  countCommentsSince,
  countOpenComments,
  reviewerCommenterKey,
} from '../../../../reviewerComments/utils/commenters.utils';

export default function useAssistantScreening() {
  const { id } = useParams<ProtocolReviewParams>();
  const [, setSearchParams] = useSearchParams();
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const [activeReview] = useProtocolActiveReview({ protocolId: id as ID });
  const { stage, protocol, protocolReviewRoute } = useProtocolReviewUtils({
    routeProps: {
      id: id as string,
      step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
    },
  });
  const [myComments] = useProtocolComments(id as ID, {
    filters: `created_by=${userId}`,
  });
  const [flagged] = useProtocolComments(id as ID, {
    filters: 'is_actionable=true',
  });
  const [overallComments] = useOverallComment(userId as ID, {
    protocolId: id as ID,
  });

  const isAssigned = activeReview?.status === PROTOCOL_REVIEW_STATUS.ASSIGNED;
  const isSubmitted = activeReview?.status === PROTOCOL_REVIEW_STATUS.COMPLETED;
  const isUnderReview = [
    PROTOCOL_STAGES.INITIAL_SUBMISSION,
    PROTOCOL_STAGES.REVISED_RESUBMISSION,
  ].includes(stage);

  const isResubmitted = stage === PROTOCOL_STAGES.REVISED_RESUBMISSION;
  const resubmission = protocol?.review_and_approval?.resubmission;
  const round = isResubmitted ? (resubmission?.round ?? 2) : 1;
  const since = isResubmitted ? resubmission?.resubmitted_at : null;
  const commentCount = countComments(myComments);
  const roundCount = countCommentsSince(myComments, since);
  const overall = overallComments[0];

  const openMyComments = () =>
    setSearchParams((params) => {
      params.set(REVIEW_TAB_PARAM, REVIEWER_COMMENTS_TAB);
      if (activeReview?.reviewer_name) {
        params.set(
          COMMENTER_PARAM,
          reviewerCommenterKey(activeReview.reviewer_name),
        );
      }
      return params;
    });

  return {
    protocolReviewRoute,
    isAssigned,
    isSubmitted,
    canAct: isAssigned && isUnderReview,
    isResubmitted,
    round,
    since,
    commentCount,
    roundCount,
    earlierCount: commentCount - roundCount,
    overall,
    isEarlierOverall: isBeforeDate(overall?.created_at, since),
    openFlagged: countOpenComments(flagged),
    submittedOn: formatDate(activeReview?.review_submitted_date),
    openMyComments,
  };
}

export type TAssistantScreening = ReturnType<typeof useAssistantScreening>;
