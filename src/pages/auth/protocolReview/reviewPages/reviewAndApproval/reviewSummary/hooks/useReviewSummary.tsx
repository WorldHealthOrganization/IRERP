import {
  PROTOCOL_DECISION_TYPES,
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEW_TYPES,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STAGES,
  PROTOCOL_STATUS,
  ROLES,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useIsLeadSecretary from '@pages/auth/protocolReview/hooks/useIsLeadSecretary';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useSecretaryConflictNotice from '@pages/auth/protocolReview/hooks/useSecretaryConflictNotice';
import { canPerformProtocolSecretaryActions } from '@pages/auth/protocolReview/utils/secretaryDelegation.utils';
import { useParams } from 'react-router-dom';

export default function useReviewSummary() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocol] = useProtocolReview({
    protocolId: id as ID,
  });

  const status = protocol?.summary?.status;
  const stage = protocol?.summary?.stage;
  const decisionType = protocol?.about?.decision;
  const {
    currentRole,
    hasConflictedSecretaryRole,
    hasDelegatedProtocolAdminRole,
  } = useSecretaryConflictNotice();
  const hasSecretaryConflict =
    protocol?.about?.has_conflict_of_interest_for_secretary === true;
  const canPerformSecretaryActions = canPerformProtocolSecretaryActions({
    role: currentRole,
    hasConflictOfInterest: hasSecretaryConflict,
  });

  const isSecretaryRole =
    canPerformSecretaryActions || currentRole === ROLES.ASSISTANT_SECRETARY;

  const isLeadSecretary = useIsLeadSecretary();
  // Other secretaries of the IRC follow the protocol read-only
  const isAdminSecretaryRole = canPerformSecretaryActions && isLeadSecretary;

  const isAssistantSecretaryRole = currentRole === ROLES.ASSISTANT_SECRETARY;

  const isReviewer = currentRole === ROLES.REVIEWER;
  const isSubmitter = currentRole === ROLES.SUBMITTER;
  const isChairman = currentRole === ROLES.CHAIRMAN;
  const isSiteSecretaryRole = currentRole === ROLES.SITE_SECRETARY;

  const [protocolReviewers] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.REVIEWER}&reviewer_status=${PROTOCOL_REVIEWER_STATUS.ACCEPTED}`,
  });
  const [invitedReviewers] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.REVIEWER}&reviewer_status=${PROTOCOL_REVIEWER_STATUS.INVITED}`,
  });

  const isChairmanForwarded =
    !!decisionType &&
    [
      PROTOCOL_DECISION_TYPES.MAJOR_REVISION,
      PROTOCOL_DECISION_TYPES.MINOR_REVISION,
    ].includes(decisionType);

  const commonConditionToMakeDecision =
    [PROTOCOL_STATUS.UNDER_REVIEW].includes(status) &&
    [
      PROTOCOL_STAGES.INITIAL_SUBMISSION,
      PROTOCOL_STAGES.REVISED_RESUBMISSION,
    ].includes(stage) &&
    isAdminSecretaryRole &&
    !isChairmanForwarded;

  const protocolAssignedReviewers =
    protocolReviewers.filter(
      (r) => r.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED,
    ) ?? [];
  const isAssignedReviewerCompletedReview = protocolAssignedReviewers.every(
    (reviewer) => reviewer.status === PROTOCOL_REVIEW_STATUS.COMPLETED,
  );
  // Expedited review: the review step is done only once every invited reviewer
  // has answered and all who accepted (at least one) have locked their review.
  const areExpeditedReviewsLocked =
    protocolAssignedReviewers.length > 0 &&
    isAssignedReviewerCompletedReview &&
    invitedReviewers.length === 0;

  const isMarkedForMeetingCompleted =
    !protocol?.about?.is_marked_for_meeting &&
    !protocol?.about?.is_applicable_for_meeting;

  const reviewType = protocol?.review_and_approval?.review_type;
  const isFullBoardReview =
    reviewType === PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW;
  const isExpeditedReview =
    reviewType === PROTOCOL_REVIEW_TYPES.EXPEDITED_REVIEW;
  const isExemptReview =
    reviewType === PROTOCOL_REVIEW_TYPES.EXEMPT_FROM_REVIEW;

  // An expedited protocol can be discussed in a board meeting when its IRC allows it.
  // The secretary decides for each protocol; once marked, it waits for the meeting
  // feedback just like a full board protocol.
  const isExpeditedMeetingEnabled =
    !!protocol?.review_and_approval?.expedited_meeting_enabled;
  const isMeetingTrack =
    isFullBoardReview ||
    (isExpeditedReview &&
      isExpeditedMeetingEnabled &&
      (!!protocol?.about?.is_marked_for_meeting ||
        !!protocol?.about?.meeting_feedback));

  const canMakeDecision =
    commonConditionToMakeDecision &&
    (isMeetingTrack
      ? (isExpeditedReview
          ? areExpeditedReviewsLocked
          : isAssignedReviewerCompletedReview) &&
        !protocol?.about?.is_marked_for_meeting &&
        !!protocol?.about?.meeting_feedback
      : isExpeditedReview
        ? areExpeditedReviewsLocked
        : isExemptReview
          ? true
          : false);

  const canScheduleMeeting =
    ![PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW].includes(stage) &&
    (isFullBoardReview ||
      (isExpeditedReview &&
        isExpeditedMeetingEnabled &&
        status === PROTOCOL_STATUS.UNDER_REVIEW)) &&
    (isExpeditedReview
      ? areExpeditedReviewsLocked
      : isAssignedReviewerCompletedReview);

  // Protocols approved by expedited review are added to the next meeting's list
  // automatically, so they are not marked by hand.
  const isReadyForMeetingMarking =
    status === PROTOCOL_STATUS.APPROVED
      ? !protocol?.about?.is_marked_for_meeting && !isExpeditedReview
      : [
          PROTOCOL_STAGES.INITIAL_SUBMISSION,
          PROTOCOL_STAGES.REVISED_RESUBMISSION,
        ].includes(stage) &&
        !protocol?.about?.is_marked_for_meeting &&
        !!protocol?.about?.is_applicable_for_meeting;
  const canMarkFullBoardMeeting =
    isAdminSecretaryRole && isReadyForMeetingMarking;

  const isMeetingScheduled = !!protocol?.about?.is_marked_for_meeting;
  const isMeetingScheduledOrCompleted =
    isMeetingScheduled || isMarkedForMeetingCompleted;
  // A letter drafted in the editor or uploaded by the secretariat
  const hasDraftedDecisionLetter =
    !!protocol?.about?.decision_letter ||
    !!protocol?.about?.decision_letter_file;
  // The lead secretary or an assistant secretary still on the protocol drafts /
  // uploads the letter (a former assistant keeps the role but not the access)
  const [assistantReview] = useProtocolActiveReview({
    protocolId: id as ID,
    queryOptions: { enabled: !!id && isAssistantSecretaryRole },
  });
  const isActiveAssistantSecretary =
    isAssistantSecretaryRole &&
    !!assistantReview &&
    ![
      PROTOCOL_REVIEWER_STATUS.UNASSIGNED,
      PROTOCOL_REVIEWER_STATUS.INACTIVE,
      PROTOCOL_REVIEWER_STATUS.DECLINED,
    ].includes(assistantReview.reviewer_status);
  const canManageDecisionLetter =
    isAdminSecretaryRole || isActiveAssistantSecretary;
  const [flaggedComments] = useProtocolComments(id as ID, {
    filters: 'is_actionable=true',
  });
  const hasFlaggedComments = flaggedComments.length > 0;
  const canChangeReviewType =
    isAdminSecretaryRole &&
    !isMeetingScheduled &&
    !hasDraftedDecisionLetter &&
    !hasFlaggedComments;

  return {
    canManageDecisionLetter,
    isSecretaryRole,
    isSiteSecretaryRole,
    isAdminSecretaryRole,
    isAssistantSecretaryRole,
    isReviewer,
    isSubmitter,
    isChairman,
    hasConflictedSecretaryRole,
    hasDelegatedProtocolAdminRole,
    status,
    stage,
    protocol,
    canMakeDecision,
    canScheduleMeeting,
    canMarkFullBoardMeeting,
    isReadyForMeetingMarking,
    isFullBoardMeetingCompleted: isMarkedForMeetingCompleted,
    isAssignedReviewerCompletedReview,
    areExpeditedReviewsLocked,
    isChairmanForwarded,
    isMeetingScheduled,
    isMeetingScheduledOrCompleted,
    hasDraftedDecisionLetter,
    hasFlaggedComments,
    canChangeReviewType,
  };
}
