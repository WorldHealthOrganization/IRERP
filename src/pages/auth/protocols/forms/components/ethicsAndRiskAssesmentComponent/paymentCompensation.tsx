import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { Center, Paper, Stack, Text } from '@mantine/core';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { ParticipantCostBearer } from './components/participantCostBearer';
import ReimbursementFields from './components/reimbursementFields';
import { SaeCompensation } from './saeCompensation';
const { useProtocolFormContext } = protocolFormContext;
export function PaymentCompensation() {
  const form = useProtocolFormContext();
  const {
    form: { ethics },
  } = useSelector(selectProtocol);
  return (
    <Stack my="md">
      {form.getValues().ethics?.has_human_subjects === 'yes' && (
        <>
          <ReduxFormGroupField
            reference="payment_and_compensation"
            reduxState={ethics}
          >
            <Text fz="body_m" fw={600} pb="md">
              <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.title" />
            </Text>
            <Paper bg="gray.0" p="md" radius="xl">
              <Stack>
                <ReimbursementFields />
                <ParticipantCostBearer />
                <ReduxFormField
                  reference="free_treatment"
                  reduxState={ethics}
                  id="ethics.free_treatment"
                  w="50%"
                  type="segmented"
                  withAsterisk
                  className="w-1/2 mt-2"
                  label={
                    <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.freeTreatment.label" />
                  }
                  description={
                    <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.freeTreatment.desc" />
                  }
                  data={[
                    {
                      value: 'yes',
                      label: (
                        <Center style={{ gap: 10 }}>
                          Yes
                          {form.getValues().ethics?.free_treatment ===
                            'yes' && <IconCheck />}
                        </Center>
                      ),
                    },
                    {
                      value: 'not_applicable',
                      label: (
                        <Center style={{ gap: 10 }}>
                          Not Applicable
                          {form.getValues().ethics?.free_treatment ===
                            'not_applicable' && <IconCheck />}
                        </Center>
                      ),
                    },
                    {
                      value: 'no',
                      label: (
                        <Center style={{ gap: 10 }}>
                          No
                          {form.getValues().ethics?.free_treatment === 'no' && (
                            <IconCheck />
                          )}
                        </Center>
                      ),
                    },
                  ]}
                  key={form.key('ethics.free_treatment')}
                  {...form.getInputProps('ethics.free_treatment')}
                />
                <SaeCompensation />
                <ReduxFormField
                  reference="medical_treatment_until_causality"
                  reduxState={ethics}
                  id="ethics.medical_treatment_until_causality"
                  type="segmented"
                  withAsterisk
                  className="w-1/2 mt-2"
                  label={
                    <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.medicalTreatment.label" />
                  }
                  description={
                    <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.medicalTreatment.desc" />
                  }
                  data={[
                    {
                      value: 'yes',
                      label: (
                        <Center style={{ gap: 10 }}>
                          Yes
                          {form.getValues().ethics
                            ?.medical_treatment_until_causality === 'yes' && (
                            <IconCheck />
                          )}
                        </Center>
                      ),
                    },
                    {
                      value: 'not_applicable',
                      label: (
                        <Center style={{ gap: 10 }}>
                          Not Applicable
                          {form.getValues().ethics
                            ?.medical_treatment_until_causality ===
                            'not_applicable' && <IconCheck />}
                        </Center>
                      ),
                    },
                    {
                      value: 'no',
                      label: (
                        <Center style={{ gap: 10 }}>
                          No
                          {form.getValues().ethics
                            ?.medical_treatment_until_causality === 'no' && (
                            <IconCheck />
                          )}
                        </Center>
                      ),
                    },
                  ]}
                  {...form.getInputProps(
                    'ethics.medical_treatment_until_causality',
                  )}
                />
                <ReduxFormField
                  reference="ancillary_care"
                  reduxState={ethics}
                  id="ethics.ancillary_care"
                  type="segmented"
                  className="w-1/2 mt-2"
                  withAsterisk
                  label={
                    <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.ancillaryCare.label" />
                  }
                  description={
                    <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.ancillaryCare.desc" />
                  }
                  data={[
                    {
                      value: 'yes',
                      label: (
                        <Center style={{ gap: 10 }}>
                          Yes
                          {form.getValues().ethics?.ancillary_care ===
                            'yes' && <IconCheck />}
                        </Center>
                      ),
                    },
                    {
                      value: 'not_applicable',
                      label: (
                        <Center style={{ gap: 10 }}>
                          Not Applicable
                          {form.getValues().ethics?.ancillary_care ===
                            'not_applicable' && <IconCheck />}
                        </Center>
                      ),
                    },
                    {
                      value: 'no',
                      label: (
                        <Center style={{ gap: 10 }}>
                          No
                          {form.getValues().ethics?.ancillary_care === 'no' && (
                            <IconCheck />
                          )}
                        </Center>
                      ),
                    },
                  ]}
                  {...form.getInputProps('ethics.ancillary_care')}
                />
                <ReduxFormField
                  reference="aefi_compensation"
                  reduxState={ethics}
                  id="ethics.aefi_compensation"
                  type="segmented"
                  withAsterisk
                  className="w-1/2 mt-2"
                  w="50%"
                  label={
                    <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.aefi.label" />
                  }
                  description={
                    <Translation tkey="protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.aefi.desc" />
                  }
                  data={[
                    {
                      value: 'yes',
                      label: (
                        <Center style={{ gap: 10 }}>
                          Yes
                          {form.getValues().ethics?.aefi_compensation ===
                            'yes' && <IconCheck />}
                        </Center>
                      ),
                    },
                    {
                      value: 'not_applicable',
                      label: (
                        <Center style={{ gap: 10 }}>
                          Not Applicable
                          {form.getValues().ethics?.aefi_compensation ===
                            'not_applicable' && <IconCheck />}
                        </Center>
                      ),
                    },
                    {
                      value: 'no',
                      label: (
                        <Center style={{ gap: 10 }}>
                          No
                          {form.getValues().ethics?.aefi_compensation ===
                            'no' && <IconCheck />}
                        </Center>
                      ),
                    },
                  ]}
                  {...form.getInputProps('ethics.aefi_compensation')}
                />
              </Stack>
            </Paper>
          </ReduxFormGroupField>
        </>
      )}
    </Stack>
  );
}
