import {
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_REVIEW_TYPES,
  PROTOCOL_STAGES,
  PROTOCOL_STATUS,
  ROLES,
} from '@/constants/protocols';
import {
  IGrandProtocol,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { RootState } from '@/redux/store';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { getProtocolReviewRoute } from '../utils';
import {
  canPerformProtocolSecretaryActions,
  getEffectiveProtocolReviewRole,
} from '../utils/secretaryDelegation.utils';
import {
  shouldFetchPreviousProtocol,
  usePreviousProtocol,
} from './usePreviousProtocol';
import useSecretaryConflictNotice from './useSecretaryConflictNotice';

type UseProtocolReviewUtilsReturnType = {
  protocolReviewRoute: string;
  isPureSecretaryRole?: boolean;
  isAssistantSecretaryRole?: boolean;
  isSubmitterRole?: boolean;
  isReviewerRole?: boolean;
  protocol?: IGrandProtocol;
  isLoading: boolean;
  status: PROTOCOL_STATUS;
  stage: PROTOCOL_STAGES;
  isAmendment: boolean;
  isAssignedToLS: boolean;
  hasPreviousVersion: boolean;
  currentRole: ROLES;
  effectiveRole?: ROLES;
  hasConflictedSecretaryRole: boolean;
  hasDelegatedProtocolAdminRole: boolean;
  isApproved: boolean;
  isSecretaryRole: boolean;
  reviewType: PROTOCOL_REVIEW_TYPES;
  isActiveStatus: boolean;
  isStudentResearchProtocolFeeRequired: boolean;
  isNonStudentResearchProtocolFeeRequired: boolean;
  isProtocolFeeRequired: boolean;
};

export default function useProtocolReviewUtils({
  protocolId,
  routeProps,
}: {
  protocolId?: string;
  routeProps?: Partial<ProtocolReviewParams> & {
    query?: string;
  };
}): UseProtocolReviewUtilsReturnType {
  const params = useParams<ProtocolReviewParams>();
  const merged = {
    id: protocolId || routeProps?.id || (params.id as string),
    type: routeProps?.type || (params.type as PROTOCOL_FORM_SUBMISSION_TYPE),
    step: routeProps?.step || (params.step as PROTOCOL_REVIEW_ROUTE_STEPS),
    reportType: routeProps?.['report-type'] || '',
    query: routeProps?.query || '',
  };

  const protocolReviewRoute = getProtocolReviewRoute(merged);
  const [protocol, { isLoading, isFetching }] = useProtocolReview({
    protocolId: merged.id,
  });
  const [previousProtocol] = usePreviousProtocol({
    id: merged.id as ID,
    queryOptions: {
      enabled: merged.id
        ? shouldFetchPreviousProtocol({
            stage: protocol?.summary?.stage,
            is_amendment: protocol?.summary?.is_amendment,
          })
        : false,
    },
  });
  const {
    currentRole,
    hasConflictedSecretaryRole,
    hasDelegatedProtocolAdminRole,
  } = useSecretaryConflictNotice();

  const profileId = useSelector((state: RootState) => state.user.profile?.id);
  const hasSecretaryConflict =
    protocol?.about?.has_conflict_of_interest_for_secretary === true;
  const leadId = protocol?.review_and_approval?.assigned_ms;
  // Once a lead secretary takes the protocol, the other secretaries only follow it
  const isOtherThanLead =
    !!protocol?.review_and_approval?.has_assigned_ms &&
    String(leadId) !== String(profileId);
  const isPureSecretaryRole =
    canPerformProtocolSecretaryActions({
      role: currentRole,
      hasConflictOfInterest: hasSecretaryConflict,
    }) && !isOtherThanLead;
  const effectiveRole = getEffectiveProtocolReviewRole({
    role: currentRole,
    hasConflictOfInterest: hasSecretaryConflict,
  });
  const isAssistantSecretaryRole = currentRole === ROLES.ASSISTANT_SECRETARY;
  const isSecretaryRole = isPureSecretaryRole || isAssistantSecretaryRole;
  const isSubmitterRole = currentRole === ROLES.SUBMITTER;
  const isReviewerRole = currentRole === ROLES.REVIEWER;
  const status = protocol?.summary?.status;
  const stage = protocol?.summary?.stage;
  const isAmendment = !!protocol?.summary?.is_amendment;
  const isAssignedToLS = protocol?.review_and_approval?.has_assigned_ms;
  const isApproved = protocol?.summary?.status === PROTOCOL_STATUS.APPROVED;
  const isActiveStatus = [
    PROTOCOL_STATUS.INITIAL_SCREENING,
    PROTOCOL_STATUS.PENDING_APPROVAL,
    PROTOCOL_STATUS.UNDER_REVIEW,
    PROTOCOL_STATUS.APPROVED,
    PROTOCOL_STATUS.COMPLETED,
    PROTOCOL_STATUS.IN_PROGRESS,
    PROTOCOL_STATUS.RESUBMISSION_REQUESTED,
    PROTOCOL_STATUS.SHARED,
    PROTOCOL_STATUS.REVIEW_COMPLETED,
  ].includes(status);

  const isStudentResearchProtocolFeeRequired =
    !!protocol?.research_team?.is_student_research &&
    !protocol?.summary?.free_for_student_protocol;

  const isNonStudentResearchProtocolFeeRequired =
    !protocol?.research_team?.is_student_research &&
    !protocol?.summary?.free_for_non_student_protocol;

  const isProtocolFeeRequired =
    isStudentResearchProtocolFeeRequired ||
    isNonStudentResearchProtocolFeeRequired;

  return {
    protocolReviewRoute,
    isPureSecretaryRole,
    isAssistantSecretaryRole,
    isSubmitterRole,
    isReviewerRole,
    currentRole,
    effectiveRole,
    hasConflictedSecretaryRole,
    hasDelegatedProtocolAdminRole,
    protocol,
    isLoading: isLoading || isFetching,
    status,
    stage,
    isAmendment,
    isAssignedToLS,
    hasPreviousVersion: !!previousProtocol,
    isApproved,
    isSecretaryRole,
    reviewType: protocol?.review_and_approval?.review_type,
    isActiveStatus,
    isStudentResearchProtocolFeeRequired,
    isNonStudentResearchProtocolFeeRequired,
    isProtocolFeeRequired,
  };
}
