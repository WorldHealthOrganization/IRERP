import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { Center, Paper, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { ParticipantCategory } from './components/participantCategory';
import { VulnerableGroup } from './components/vulnerableGroup';
const { useProtocolFormContext } = protocolForm;
export function HumanStudyDetails() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { ethics },
  } = useSelector(selectProtocol);

  form.watch('ethics.has_human_subjects', ({ value }) => {
    if (value === 'no') {
      form.setFieldValue('ethics.participant_category', []);
      form.setFieldValue('ethics.has_safeguard', 'no');
      form.setFieldValue('ethics.has_informed_consent', '');
      form.setFieldValue('ethics.reimbursement_expenditure', '');
      form.setFieldValue('ethics.reimbursement_incentive', '');
      form.setFieldValue('ethics.participant_cost_bearer', []);
      form.setFieldValue('ethics.other_participant_cost_bearer', '');
      form.setFieldValue('ethics.free_treatment', 'no');
      form.setFieldValue('ethics.sae_compensation_normal', '');
      form.setFieldValue('ethics.sae_compensation_serious', '');
      form.setFieldValue('ethics.medical_treatment_until_causality', 'no');
      form.setFieldValue('ethics.ancillary_care', 'no');
      form.setFieldValue('ethics.aefi_compensation', 'no');
      form.setFieldValue('ethics.confidentiality_of_data', '');
    }
  });
  form.watch('ethics.participant_category', ({ value }) => {
    if (!value?.includes('OTHER')) {
      form.setFieldValue('ethics.other_participant_category', '');
    }
  });
  form.watch('ethics.has_safeguard', ({ value }) => {
    if (value === 'no') {
      form.setFieldValue('ethics.safeguard', '');
    }
  });

  return (
    <Stack my={rem(16)}>
      <Text fz="body_m" fw={600}>
        <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.title" />
      </Text>
      <Paper bg="gray.0" p="md">
        <ReduxFormField
          reference="has_human_subjects"
          reduxState={ethics}
          id="ethics.has_human_subjects"
          w="30%"
          type="segmented"
          className="w-1/2"
          description={
            <Stack pb={'xs'}>
              <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.humanSubjects.desc" />
            </Stack>
          }
          label={
            <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.humanSubjects.label" />
          }
          data={[
            {
              value: 'yes',
              label: (
                <Center style={{ gap: 10 }}>
                  Yes
                  {form.getValues().ethics?.has_human_subjects === 'yes' && (
                    <IconCheck />
                  )}
                </Center>
              ),
            },
            {
              value: 'no',
              label: (
                <Center style={{ gap: 10 }}>
                  No
                  {form.getValues().ethics?.has_human_subjects === 'no' && (
                    <IconCheck />
                  )}
                </Center>
              ),
            },
          ]}
          key={form.key('ethics.has_human_subjects')}
          {...form.getInputProps('ethics.has_human_subjects')}
        />
        <ParticipantCategory />
        <VulnerableGroup />
      </Paper>
    </Stack>
  );
}
