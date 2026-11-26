import {
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import { IListReponse } from '@/interface/api.interface';
import {
  IAssistantSecretary,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import useFetch from '@hooks/useFetch';
import useIsLeadSecretary from '@pages/auth/protocolReview/hooks/useIsLeadSecretary';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  countComments,
  countOpenComments,
} from '../../../../reviewerComments/utils/commenters.utils';
import { TStepState } from '../../../components/workflow/WorkflowStep';
import { SCREENING_STEPS, TScreeningStep } from '../constants';

export default function useLeadScreening() {
  const { id } = useParams<ProtocolReviewParams>();
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const { protocol, stage, isPureSecretaryRole, protocolReviewRoute } =
    useProtocolReviewUtils({
      routeProps: {
        id: id as string,
        step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
      },
    });
  const review = protocol?.review_and_approval;
  const isLeadSecretary = useIsLeadSecretary();

  const [assistants] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}`,
  });
  const [myComments] = useProtocolComments(id as ID, {
    filters: `created_by=${userId}`,
  });
  const [flagged] = useProtocolComments(id as ID, {
    filters: 'is_actionable=true',
  });
  const assignedIRCId = protocol?.routing?.assigned_irc;
  const ircAssistants = useFetch<'get', IListReponse<IAssistantSecretary>>(
    `/irc/assistant-members/`,
    'get',
    { enabled: !!assignedIRCId },
    `irc=${assignedIRCId}`,
  );

  const hasLead = !!review?.has_assigned_ms;
  const isWithResearcher = stage === PROTOCOL_STAGES.PENDING_RESUBMISSION;
  const isResubmitted = stage === PROTOCOL_STAGES.REVISED_RESUBMISSION;
  // The first resubmission is round 2
  const round = isResubmitted ? (review?.resubmission?.round ?? 2) : 1;
  const assistant = assistants.find((a) =>
    [
      PROTOCOL_REVIEWER_STATUS.ACCEPTED,
      PROTOCOL_REVIEWER_STATUS.INVITED,
    ].includes(a.reviewer_status),
  );
  const assistantDone = assistant?.status === PROTOCOL_REVIEW_STATUS.COMPLETED;
  const screenedByLead = !assistant && countComments(myComments) > 0;
  const canDecideWithoutAssistant = isResubmitted && !!assistant;
  const isScreeningAlone = hasLead && !isWithResearcher && !assistant;

  const currentStep: TScreeningStep | undefined = !hasLead
    ? 'lead'
    : isWithResearcher
      ? undefined
      : assistantDone || screenedByLead || canDecideWithoutAssistant
        ? 'decision'
        : 'screening';
  const currentIndex = currentStep
    ? SCREENING_STEPS.indexOf(currentStep)
    : SCREENING_STEPS.length;
  const stateOf = (step: TScreeningStep): TStepState => {
    if (step === 'decision' && isScreeningAlone) return 'current';
    const index = SCREENING_STEPS.indexOf(step);
    if (index < currentIndex) return 'done';
    return index === currentIndex ? 'current' : 'upcoming';
  };

  return {
    review,
    isPureSecretaryRole,
    protocolReviewRoute,
    hasLead,
    isWithResearcher,
    isResubmitted,
    round,
    assistant,
    assistantDone,
    screenedByLead,
    openFlagged: countOpenComments(flagged),
    canDelegate:
      isLeadSecretary && !!ircAssistants?.data?.data?.results?.length,
    stateOf,
  };
}

export type TLeadScreening = ReturnType<typeof useLeadScreening>;
