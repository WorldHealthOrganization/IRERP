import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';
import { AnticipatedBenefits } from './components/anticipatedBenefits';
import { ParticipantRiskLevel } from './components/participantRiskLevel';
import { TypeOfConsent } from './components/typeOfConsent';

export function ConsentAndRiskInfo() {
  const {
    form: { ethics },
  } = useSelector(selectProtocol);
  return (
    <>
      <ReduxFormGroupField
        reference="risk_and_benefits"
        reduxState={ethics}
        label={
          <Text fz="body_m" fw={600} pt="xs">
            <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.title" />
          </Text>
        }
      >
        <Stack>
          <Paper bg="gray.0" p="md" my="sm">
            <ParticipantRiskLevel />
            <AnticipatedBenefits />
          </Paper>
        </Stack>
      </ReduxFormGroupField>
      <TypeOfConsent />
    </>
  );
}
