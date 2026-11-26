import { Stack } from '@mantine/core';
import AssignedToStrip from '../../../../components/workflow/AssignedToStrip';
import NextStepCard from '../../../../components/workflow/NextStepCard';
import useLeadScreening from '../../hooks/useLeadScreening';
import useLeadScreeningNextStep from '../../hooks/useLeadScreeningNextStep';
import DecisionStep from './DecisionStep';
import LeadStep from './LeadStep';
import ScreeningStep from './ScreeningStep';

export default function LeadScreeningSummary() {
  const screening = useLeadScreening();
  const nextStep = useLeadScreeningNextStep(screening);

  return (
    <Stack gap="lg" data-testid="screening-workflow">
      <NextStepCard
        message={nextStep.message}
        action={screening.isPureSecretaryRole ? nextStep.action : undefined}
        waiting={nextStep.waiting}
      />
      <AssignedToStrip />
      <Stack gap="md">
        <LeadStep screening={screening} />
        <ScreeningStep screening={screening} />
        <DecisionStep screening={screening} />
      </Stack>
    </Stack>
  );
}
