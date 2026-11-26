import useTranslation from '@hooks/useTranslation';
import {
  INextStepAction,
  scrollToStep,
} from '../../../components/workflow/NextStepCard';
import { SCREENING, SCREENING_STEP_IDS } from '../constants';
import { TLeadScreening } from './useLeadScreening';

interface INextStep {
  message: string;
  action?: INextStepAction;
  waiting?: boolean;
}

export default function useLeadScreeningNextStep({
  hasLead,
  isWithResearcher,
  isResubmitted,
  round,
  assistant,
  assistantDone,
  screenedByLead,
}: TLeadScreening): INextStep {
  const { t } = useTranslation();
  const name = assistant?.reviewer_name ?? '';
  const goToDecision = {
    label: t(`${SCREENING}.actions.goToDecision`),
    onClick: () => scrollToStep(SCREENING_STEP_IDS.decision),
  };

  if (!hasLead) {
    return {
      message: t(`${SCREENING}.next.assign`),
      action: {
        label: t(`${SCREENING}.actions.assignToMe`),
        onClick: () => scrollToStep(SCREENING_STEP_IDS.lead),
      },
    };
  }
  if (isWithResearcher) {
    return { message: t(`${SCREENING}.next.withResearcher`), waiting: true };
  }
  if (assistant && !assistantDone) {
    if (isResubmitted) {
      return {
        message: t(`${SCREENING}.next.resubmittedWaiting`, { name, round }),
        action: goToDecision,
      };
    }
    return {
      message: t(`${SCREENING}.next.waitingAssistant`, { name }),
      waiting: true,
    };
  }
  if (assistantDone) {
    return {
      message: t(
        `${SCREENING}.next.${isResubmitted ? 'resubmittedAssistantDone' : 'assistantDone'}`,
        { name, round },
      ),
      action: goToDecision,
    };
  }
  if (screenedByLead) {
    return { message: t(`${SCREENING}.next.decide`), action: goToDecision };
  }
  return {
    message: t(`${SCREENING}.next.${isResubmitted ? 'rescreen' : 'start'}`, {
      round,
    }),
    action: {
      label: t(`${SCREENING}.actions.startScreening`),
      onClick: () => scrollToStep(SCREENING_STEP_IDS.screening),
    },
  };
}
