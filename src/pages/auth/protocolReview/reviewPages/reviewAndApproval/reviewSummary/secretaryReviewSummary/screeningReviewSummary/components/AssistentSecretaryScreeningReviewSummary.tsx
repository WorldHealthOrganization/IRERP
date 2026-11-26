import useTranslation from '@hooks/useTranslation';
import { Stack } from '@mantine/core';
import AssignedToStrip from '../../../components/workflow/AssignedToStrip';
import WorkflowStep from '../../../components/workflow/WorkflowStep';
import { SCREENING } from '../constants';
import useAssistantScreening from '../hooks/useAssistantScreening';
import AssistantNextStep from './assistantScreening/AssistantNextStep';
import YourScreeningStep from './assistantScreening/YourScreeningStep';

export default function AssistentSecretaryScreeningReviewSummary() {
  const { t } = useTranslation();
  const screening = useAssistantScreening();

  return (
    <Stack gap="lg" data-testid="screening-workflow">
      <AssistantNextStep screening={screening} />
      <AssignedToStrip />
      <Stack gap="md">
        <YourScreeningStep screening={screening} />
        <WorkflowStep
          id="lead-decision"
          number={2}
          title={t(`${SCREENING}.steps.leadDecision`)}
          state="upcoming"
          summary={t(`${SCREENING}.assistant.leadDecides`)}
        />
      </Stack>
    </Stack>
  );
}
