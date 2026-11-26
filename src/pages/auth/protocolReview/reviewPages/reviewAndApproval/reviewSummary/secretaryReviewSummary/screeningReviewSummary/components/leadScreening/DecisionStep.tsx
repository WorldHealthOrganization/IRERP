import useTranslation from '@hooks/useTranslation';
import { Group, Stack } from '@mantine/core';
import CompleteScreeningButton from '@pages/auth/protocolReview/components/protocolActions/components/CompleteScreeningButton';
import DecisionFlaggedComments from '../../../../components/workflow/DecisionFlaggedComments';
import WorkflowStep from '../../../../components/workflow/WorkflowStep';
import { SCREENING, SCREENING_STEP_IDS } from '../../constants';
import { TLeadScreening } from '../../hooks/useLeadScreening';
import ScreeningSecretaryProtocolActions from '../secretaryProtocolActions';

export default function DecisionStep({
  screening,
}: {
  screening: TLeadScreening;
}) {
  const { t } = useTranslation();
  const { isWithResearcher, openFlagged, stateOf } = screening;
  const state = stateOf('decision');

  const summary = isWithResearcher
    ? t(`${SCREENING}.decision.returned`)
    : state === 'upcoming'
      ? t(`${SCREENING}.decision.upcoming`)
      : t(
          `${SCREENING}.decision.${openFlagged > 0 ? 'withFlagged' : 'ready'}`,
          { count: openFlagged },
        );

  return (
    <WorkflowStep
      id={SCREENING_STEP_IDS.decision}
      number={3}
      title={t(`${SCREENING}.steps.decision`)}
      state={state}
      summary={summary}
    >
      {!isWithResearcher && (
        <Stack gap="md">
          <DecisionFlaggedComments count={openFlagged} />
          <Group gap="sm" align="center">
            <CompleteScreeningButton />
            <ScreeningSecretaryProtocolActions />
          </Group>
        </Stack>
      )}
    </WorkflowStep>
  );
}
