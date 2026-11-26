import image from '@/assets/ircReview/awaiting-adminResponse.png';
import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEW_TYPES,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Button, Stack } from '@mantine/core';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { handleAssignReviewerModal } from '@pages/auth/protocolReview/reviewPages/components/assignReviewer/modals/AssignReviewerModal';
import { IconArrowRight } from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useParams } from 'react-router-dom';
import { countOpenComments } from '../../../../reviewerComments/utils/commenters.utils';
import ProtocolDecision from '../../../components/protocolDecision';
import { useReviewProgress } from '../../../components/ReviewProgress';
import ScheduleMeeting from '../../../components/scheduleMeeting';
import StatusCard from '../../../components/StatusCard';
import ReviewTypeSelectedComponent from '../../../components/ReviewTypeSelectedComponent';
import AssignedToStrip from '../../../components/workflow/AssignedToStrip';
import DecisionFlaggedComments from '../../../components/workflow/DecisionFlaggedComments';
import NextStepCard, {
  INextStepAction,
  scrollToStep,
} from '../../../components/workflow/NextStepCard';
import ReviewerStatusList from '../../../components/workflow/ReviewerStatusList';
import WorkflowStep, {
  TStepState,
  WORKFLOW,
} from '../../../components/workflow/WorkflowStep';
import useReviewSummary from '../../../hooks/useReviewSummary';
import { handleOpenForwardToSubmitterModal } from '../../screeningReviewSummary/components/secretaryProtocolActions/components/ForwardToSubmitterModal';
import ReviewSummaryPlaceholder from '../components/ReviewSummaryPlaceholder';
import SelectProtocolReviewTypeForm from '../components/ReviewTypeFields';
import AssistantReviewDecision from './components/AssistantReviewDecision';
import ChairmanForwardedSecretaryContent from './components/ChairmanForwardedSecretaryContent';

type TWorkflowStep = 'type' | 'reviews' | 'meeting' | 'decision';

export const UNDER_REVIEW_STEP_IDS: Record<TWorkflowStep, string> = {
  type: 'review-type',
  reviews: 'reviews',
  meeting: 'board-meeting',
  decision: 'decision',
};

const WAITING_STATES = [
  'waiting_acceptance',
  'reviews_in_progress',
  'waiting_meeting',
];

export default function SecretaryUnderReviewApprovalContent({
  readOnly = false,
}: {
  readOnly?: boolean;
}) {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({ protocolId: id as ID });
  const {
    canMakeDecision,
    canScheduleMeeting,
    isChairmanForwarded,
    isAssistantSecretaryRole,
    isAdminSecretaryRole,
    isAssignedReviewerCompletedReview,
    areExpeditedReviewsLocked,
    protocol,
  } = useReviewSummary();
  const { t } = useTranslation();
  const progress = useReviewProgress();
  const { current, stateKey, isWithChairperson, isLead } = progress;

  const [flagged] = useProtocolComments(id as ID, {
    filters: 'is_actionable=true',
  });
  const openFlaggedCount = countOpenComments(flagged);

  const reviewType = protocolData?.review_and_approval?.review_type;
  const isExemptReview =
    reviewType === PROTOCOL_REVIEW_TYPES.EXEMPT_FROM_REVIEW;
  const isFullBoardReview =
    reviewType === PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW;
  const isExpeditedReview =
    reviewType === PROTOCOL_REVIEW_TYPES.EXPEDITED_REVIEW;
  const hasMeetingStep = progress.steps.includes('meeting');
  const isWithResearcher =
    protocolData?.summary?.stage === PROTOCOL_STAGES.PENDING_RESUBMISSION;
  const revisionDecision = protocolData?.about?.decision;

  const [activeReview] = useProtocolActiveReview({
    protocolId: id as ID,
    queryOptions: { enabled: isAssistantSecretaryRole },
  });
  const canNotifySecretaryForReview =
    !readOnly &&
    isAssistantSecretaryRole &&
    activeReview?.status === PROTOCOL_REVIEW_STATUS.ASSIGNED &&
    [
      PROTOCOL_STAGES.INITIAL_SUBMISSION,
      PROTOCOL_STAGES.REVISED_RESUBMISSION,
    ].includes(protocolData?.summary?.stage);
  // The assistant secretary can send for revision once the lead secretary could decide.
  const canAssistantSendForRevision =
    !isChairmanForwarded &&
    (isFullBoardReview
      ? isAssignedReviewerCompletedReview &&
        !protocol?.about?.is_marked_for_meeting &&
        !!protocol?.about?.meeting_feedback
      : isExpeditedReview
        ? areExpeditedReviewsLocked
        : isExemptReview);

  const steps: TWorkflowStep[] = [
    'type',
    ...(isExemptReview ? [] : (['reviews'] as TWorkflowStep[])),
    ...(hasMeetingStep ? (['meeting'] as TWorkflowStep[]) : []),
    'decision',
  ];
  const currentStep: TWorkflowStep | undefined = readOnly
    ? undefined
    : !reviewType
      ? 'type'
      : current?.step === 'reviewers'
        ? 'reviews'
        : (current?.step as TWorkflowStep | undefined);
  const currentIndex = currentStep ? steps.indexOf(currentStep) : steps.length;
  const stateOf = (step: TWorkflowStep): TStepState => {
    const index = steps.indexOf(step);
    if (index < currentIndex) return 'done';
    if (index === currentIndex) return 'current';
    return step === 'decision' && canNotifySecretaryForReview
      ? 'current'
      : 'upcoming';
  };

  const role = isLead ? 'secretary' : 'assistantSecretary';
  const nextStep = (() => {
    if (readOnly) return null;
    if (isWithResearcher) {
      return {
        message: revisionDecision
          ? t(`${WORKFLOW}.next.withResearcher`, {
              decision: normalizeSnakeCase(revisionDecision),
            })
          : t(`${WORKFLOW}.next.withResearcherPlain`),
        waiting: true,
      };
    }
    if (!reviewType) {
      return isAdminSecretaryRole
        ? {
            message: t(`${WORKFLOW}.next.chooseReviewType`),
            action: {
              label: t(`${WORKFLOW}.actions.chooseReviewType`),
              onClick: () => scrollToStep(UNDER_REVIEW_STEP_IDS.type),
            },
          }
        : { message: t(`${WORKFLOW}.next.waitReviewType`), waiting: true };
    }
    if (isWithChairperson) {
      return { message: t(`${WORKFLOW}.next.withChairperson`), waiting: true };
    }
    if (!stateKey || !currentStep) return null;
    const message = (
      <Translation
        tkey={`protocolReview.statusPage.${role}.reviewState.${stateKey}`}
        options={{
          progress: progress.progress,
          decision: progress.decision,
        }}
      />
    );
    if (!isLead) {
      return canNotifySecretaryForReview
        ? {
            message,
            action: {
              label: t(`${WORKFLOW}.actions.goToDecision`),
              onClick: () => scrollToStep(UNDER_REVIEW_STEP_IDS.decision),
            },
          }
        : { message, waiting: true };
    }
    if (WAITING_STATES.includes(stateKey)) return { message, waiting: true };
    const actions: Record<string, INextStepAction> = {
      assign_reviewers: {
        label: t(`${WORKFLOW}.actions.assignReviewer`),
        onClick: () => handleAssignReviewerModal(),
      },
      replace_declined: {
        label: t(`${WORKFLOW}.actions.assignReviewer`),
        onClick: () => handleAssignReviewerModal(),
      },
      review_overdue: {
        label: t(`${WORKFLOW}.actions.viewReviews`),
        onClick: () => scrollToStep(UNDER_REVIEW_STEP_IDS.reviews),
      },
      mark_for_meeting: {
        label: t(`${WORKFLOW}.actions.goToMeeting`),
        onClick: () => scrollToStep(UNDER_REVIEW_STEP_IDS.meeting),
      },
    };
    return {
      message,
      action: actions[stateKey] ?? {
        label: t(`${WORKFLOW}.actions.goToDecision`),
        onClick: () => scrollToStep(UNDER_REVIEW_STEP_IDS.decision),
      },
    };
  })();

  const meetingOutcome = protocolData?.about?.meeting_outcome;
  const meetingSummary = meetingOutcome
    ? t(
        `${WORKFLOW}.meeting.${
          meetingOutcome.decision_display ? 'heldWithDecision' : 'held'
        }`,
        {
          date: formatDate(meetingOutcome.meeting_date),
          decision: meetingOutcome.decision_display,
        },
      )
    : t(
        `${WORKFLOW}.meeting.${
          protocolData?.about?.is_marked_for_meeting ? 'marked' : 'ready'
        }`,
      );

  const summaryOf = (step: TWorkflowStep, done: string, upcoming: string) =>
    stateOf(step) === 'upcoming' ? upcoming : done;

  return (
    <Stack gap="lg" data-testid="review-workflow">
      {nextStep && (
        <NextStepCard
          message={nextStep.message}
          action={'action' in nextStep ? nextStep.action : undefined}
          waiting={'waiting' in nextStep ? nextStep.waiting : false}
        />
      )}
      <AssignedToStrip />

      <Stack gap="md">
        <WorkflowStep
          id={UNDER_REVIEW_STEP_IDS.type}
          number={1}
          title={t(`${WORKFLOW}.steps.type`)}
          state={stateOf('type')}
          summary={
            reviewType
              ? normalizeSnakeCase(reviewType)
              : t(`${WORKFLOW}.type.choose`)
          }
        >
          {reviewType ? (
            <ReviewTypeSelectedComponent />
          ) : isAdminSecretaryRole ? (
            <SelectProtocolReviewTypeForm />
          ) : (
            <ReviewSummaryPlaceholder />
          )}
        </WorkflowStep>

        {steps.includes('reviews') && (
          <WorkflowStep
            id={UNDER_REVIEW_STEP_IDS.reviews}
            number={steps.indexOf('reviews') + 1}
            title={t(`${WORKFLOW}.steps.reviews`)}
            state={stateOf('reviews')}
            summary={summaryOf(
              'reviews',
              progress.progress
                ? t(`${WORKFLOW}.reviews.summary`, {
                    progress: progress.progress,
                  })
                : t(`${WORKFLOW}.reviews.summaryPlain`),
              t(`${WORKFLOW}.reviews.upcoming`),
            )}
          >
            <ReviewerStatusList readOnly={readOnly} />
          </WorkflowStep>
        )}

        {hasMeetingStep && (
          <WorkflowStep
            id={UNDER_REVIEW_STEP_IDS.meeting}
            number={steps.indexOf('meeting') + 1}
            title={t(`${WORKFLOW}.steps.meeting`)}
            state={stateOf('meeting')}
            summary={summaryOf(
              'meeting',
              meetingSummary,
              t(`${WORKFLOW}.meeting.upcoming`),
            )}
          >
            <Stack gap="md">
              {!readOnly && stateOf('meeting') === 'current' && (
                <DecisionFlaggedComments count={openFlaggedCount} />
              )}
              {(canScheduleMeeting || readOnly) && (
                <ScheduleMeeting hideTitle readOnly={readOnly} />
              )}
            </Stack>
          </WorkflowStep>
        )}

        <WorkflowStep
          id={UNDER_REVIEW_STEP_IDS.decision}
          number={steps.length}
          title={t(
            `${WORKFLOW}.steps.${isWithChairperson ? 'withChairperson' : 'decision'}`,
          )}
          state={stateOf('decision')}
          summary={summaryOf(
            'decision',
            isWithResearcher
              ? t(`${WORKFLOW}.decision.returned`)
              : readOnly
                ? t(`${WORKFLOW}.decision.made`)
                : t(`${WORKFLOW}.decision.summary`),
            t(
              `${WORKFLOW}.decision.${
                hasMeetingStep ? 'upcomingMeeting' : 'upcomingReviews'
              }`,
            ),
          )}
        >
          {!readOnly && (
            <Stack gap="md">
              <DecisionFlaggedComments count={openFlaggedCount} />
              {isChairmanForwarded && <ChairmanForwardedSecretaryContent />}
              {canMakeDecision && <ProtocolDecision hideTitle />}
              {protocolData?.summary?.stage ===
                PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW && (
                <StatusCard
                  image={image}
                  title="Awaiting for Chairperson Decision"
                  description="Your protocol application is currently being reviewed by the Chairperson. You will be notified once a decision has been made."
                  styleProps={{
                    containerProps: {
                      bg: 'gray.0',
                      className: 'border border-[var(--mantine-color-gray-3)]',
                    },
                  }}
                />
              )}
              {isChairmanForwarded && (
                <Button
                  variant="filled"
                  w="fit-content"
                  fw={500}
                  fz="body_s"
                  rightSection={<IconArrowRight size={16} stroke={2} />}
                  type="button"
                  onClick={() =>
                    handleOpenForwardToSubmitterModal(
                      protocolData?.about?.decision,
                    )
                  }
                >
                  <Translation tkey="protocolReview.tabs.review.actions.forwardToSubmitter" />
                </Button>
              )}
              {canNotifySecretaryForReview && (
                <AssistantReviewDecision
                  canSendForRevision={canAssistantSendForRevision}
                  // The assistant acts once every reviewer has completed (exempt: no reviewers)
                  areReviewsIn={isExemptReview || areExpeditedReviewsLocked}
                />
              )}
            </Stack>
          )}
        </WorkflowStep>
      </Stack>
    </Stack>
  );
}
