import useTranslation from '@hooks/useTranslation';
import { useNavigate } from 'react-router-dom';
import NextStepCard from '../../../../components/workflow/NextStepCard';
import { SCREENING } from '../../constants';
import { TAssistantScreening } from '../../hooks/useAssistantScreening';

export default function AssistantNextStep({
  screening,
}: {
  screening: TAssistantScreening;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { canAct, isResubmitted, isSubmitted, round, submittedOn } = screening;

  if (canAct) {
    return (
      <NextStepCard
        message={
          isResubmitted
            ? t(`${SCREENING}.assistant.nextResubmitted`, { round })
            : t(`${SCREENING}.assistant.next`)
        }
        action={{
          label: t(`${SCREENING}.actions.openForm`),
          onClick: () => navigate(screening.protocolReviewRoute),
        }}
      />
    );
  }
  return (
    <NextStepCard
      message={
        isSubmitted
          ? t(`${SCREENING}.assistant.submitted`, { date: submittedOn })
          : t(`${SCREENING}.next.withResearcher`)
      }
      waiting
    />
  );
}
