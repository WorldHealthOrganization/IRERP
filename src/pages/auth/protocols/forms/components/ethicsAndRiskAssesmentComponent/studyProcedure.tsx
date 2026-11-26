import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { Center, Paper, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { IsShippedOutside } from './components/isShippedOutside';

const { useProtocolFormContext } = protocolForm;
export function StudyProcedureInfo() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { ethics },
  } = useSelector(selectProtocol);

  form.watch('ethics.collection_bio_samples', ({ value }) => {
    if (value === 'no') {
      form.setFieldValue('ethics.is_shipped_outside', 'no');
      form.setFieldValue('ethics.shipping_reason', '');
    }
  });

  return (
    <>
      <ReduxFormGroupField
        reference="study_procedures"
        reduxState={ethics}
        label={
          <Text fz="body_m" fw={600}>
            <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.title" />
          </Text>
        }
      >
        <Paper bg="gray.0" p="md">
          <Stack>
            <ReduxFormField
              id="ethics.use_of_new_medical_treatment"
              reference="use_of_new_medical_treatment"
              reduxState={ethics}
              type="segmented"
              className="w-1/2 mt-2"
              withAsterisk
              w="30%"
              mb={'xs'}
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.newMedicalTreatment.label" />
              }
              description={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.newMedicalTreatment.desc" />
              }
              data={[
                {
                  value: 'yes',
                  label: (
                    <Center style={{ gap: 10 }}>
                      Yes
                      {form.getValues().ethics?.use_of_new_medical_treatment ===
                        'yes' && <IconCheck />}
                    </Center>
                  ),
                },
                {
                  value: 'no',
                  label: (
                    <Center style={{ gap: 10 }}>
                      No
                      {form.getValues().ethics?.use_of_new_medical_treatment ===
                        'no' && <IconCheck />}
                    </Center>
                  ),
                },
              ]}
              key={form.key('ethics.use_of_new_medical_treatment')}
              {...form.getInputProps('ethics.use_of_new_medical_treatment')}
            />
          </Stack>
          <Stack>
            <ReduxFormField
              id="ethics.collection_bio_samples"
              reference="collection_bio_samples"
              reduxState={ethics}
              type="segmented"
              className="w-1/2 mt-2"
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.biologicalSample.label" />
              }
              description={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.biologicalSample.desc" />
              }
              w="30%"
              data={[
                {
                  value: 'yes',
                  label: (
                    <Center style={{ gap: 10 }}>
                      Yes
                      {form.getValues().ethics?.collection_bio_samples ===
                        'yes' && <IconCheck />}
                    </Center>
                  ),
                },
                {
                  value: 'no',
                  label: (
                    <Center style={{ gap: 10 }}>
                      No
                      {form.getValues().ethics?.collection_bio_samples ===
                        'no' && <IconCheck />}
                    </Center>
                  ),
                },
              ]}
              key={form.key('ethics.collection_bio_samples')}
              {...form.getInputProps('ethics.collection_bio_samples')}
            />
          </Stack>
          <Stack>
            <IsShippedOutside />
          </Stack>
          <Stack>
            <ReduxFormField
              id="ethics.use_of_ionizing_radiation"
              reference="use_of_ionizing_radiation"
              reduxState={ethics}
              type="segmented"
              withAsterisk
              className="w-1/2 mt-2"
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.useOfIonization.label" />
              }
              description={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.useOfIonization.desc" />
              }
              w="30%"
              data={[
                {
                  value: 'yes',
                  label: (
                    <Center style={{ gap: 10 }}>
                      Yes
                      {form.getValues().ethics?.use_of_ionizing_radiation ===
                        'yes' && <IconCheck />}
                    </Center>
                  ),
                },
                {
                  value: 'no',
                  label: (
                    <Center style={{ gap: 10 }}>
                      No
                      {form.getValues().ethics?.use_of_ionizing_radiation ===
                        'no' && <IconCheck />}
                    </Center>
                  ),
                },
              ]}
              key={form.key('ethics.use_of_ionizing_radiation')}
              {...form.getInputProps('ethics.use_of_ionizing_radiation')}
            />
          </Stack>
          <Stack>
            <ReduxFormField
              id="ethics.involvement_of_pain"
              reference="involvement_of_pain"
              reduxState={ethics}
              withAsterisk
              type="segmented"
              className="w-1/2 mt-2"
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.involvementOfPain.label" />
              }
              description={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.involvementOfPain.desc" />
              }
              w="30%"
              data={[
                {
                  value: 'yes',
                  label: (
                    <Center style={{ gap: 10 }}>
                      Yes
                      {form.getValues().ethics?.involvement_of_pain ===
                        'yes' && <IconCheck />}
                    </Center>
                  ),
                },
                {
                  value: 'no',
                  label: (
                    <Center style={{ gap: 10 }}>
                      No
                      {form.getValues().ethics?.involvement_of_pain ===
                        'no' && <IconCheck />}
                    </Center>
                  ),
                },
              ]}
              key={form.key('ethics.involvement_of_pain')}
              {...form.getInputProps('ethics.involvement_of_pain')}
            />
          </Stack>
          <Stack>
            <ReduxFormField
              id="ethics.collection_of_sensitive_data"
              reference="collection_of_sensitive_data"
              reduxState={ethics}
              withAsterisk
              type="segmented"
              className="w-1/2 mt-2"
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.sensitiveData.label" />
              }
              description={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.sensitiveData.desc" />
              }
              w="30%"
              data={[
                {
                  value: 'yes',
                  label: (
                    <Center style={{ gap: 10 }}>
                      Yes
                      {form.getValues().ethics?.collection_of_sensitive_data ===
                        'yes' && <IconCheck />}
                    </Center>
                  ),
                },
                {
                  value: 'no',
                  label: (
                    <Center style={{ gap: 10 }}>
                      No
                      {form.getValues().ethics?.collection_of_sensitive_data ===
                        'no' && <IconCheck />}
                    </Center>
                  ),
                },
              ]}
              key={form.key('ethics.collection_of_sensitive_data')}
              {...form.getInputProps('ethics.collection_of_sensitive_data')}
            />
          </Stack>
          <Stack>
            <ReduxFormField
              id="ethics.use_of_assisted_reproductive_tech"
              reference="use_of_assisted_reproductive_tech"
              reduxState={ethics}
              withAsterisk
              type="segmented"
              className="w-1/2 mt-2"
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.reproductiveTech.label" />
              }
              description={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.reproductiveTech.desc" />
              }
              w="30%"
              data={[
                {
                  value: 'yes',
                  label: (
                    <Center style={{ gap: 10 }}>
                      Yes
                      {form.getValues().ethics
                        ?.use_of_assisted_reproductive_tech === 'yes' && (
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
                      {form.getValues().ethics
                        ?.use_of_assisted_reproductive_tech === 'no' && (
                        <IconCheck />
                      )}
                    </Center>
                  ),
                },
              ]}
              key={form.key('ethics.use_of_assisted_reproductive_tech')}
              {...form.getInputProps(
                'ethics.use_of_assisted_reproductive_tech',
              )}
            />
          </Stack>
          <Stack>
            <ReduxFormField
              id="ethics.genetic_genomic_research"
              reference="genetic_genomic_research"
              reduxState={ethics}
              withAsterisk
              type="segmented"
              className="w-1/2 mt-2"
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.geneticresearch.label" />
              }
              description={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.geneticresearch.desc" />
              }
              w="30%"
              data={[
                {
                  value: 'yes',
                  label: (
                    <Center style={{ gap: 10 }}>
                      Yes
                      {form.getValues().ethics?.genetic_genomic_research ===
                        'yes' && <IconCheck />}
                    </Center>
                  ),
                },
                {
                  value: 'no',
                  label: (
                    <Center style={{ gap: 10 }}>
                      No
                      {form.getValues().ethics?.genetic_genomic_research ===
                        'no' && <IconCheck />}
                    </Center>
                  ),
                },
              ]}
              key={form.key('ethics.genetic_genomic_research')}
              {...form.getInputProps('ethics.genetic_genomic_research')}
            />
          </Stack>
          <Stack>
            <ReduxFormField
              id="ethics.stem_cell_research"
              reference="stem_cell_research"
              reduxState={ethics}
              withAsterisk
              type="segmented"
              className="w-1/2 mt-2"
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.stemCell.label" />
              }
              description={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.stemCell.desc" />
              }
              w="30%"
              data={[
                {
                  value: 'yes',
                  label: (
                    <Center style={{ gap: 10 }}>
                      Yes
                      {form.getValues().ethics?.stem_cell_research ===
                        'yes' && <IconCheck />}
                    </Center>
                  ),
                },
                {
                  value: 'no',
                  label: (
                    <Center style={{ gap: 10 }}>
                      No
                      {form.getValues().ethics?.stem_cell_research === 'no' && (
                        <IconCheck />
                      )}
                    </Center>
                  ),
                },
              ]}
              key={form.key('ethics.stem_cell_research')}
              {...form.getInputProps('ethics.stem_cell_research')}
            />
          </Stack>
          <Stack>
            <ReduxFormField
              id="ethics.biosafety_risk"
              reference="biosafety_risk"
              withAsterisk
              reduxState={ethics}
              type="segmented"
              className="w-1/2 mt-2"
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.Biosafety.label" />
              }
              description={
                <Translation tkey="protocols.steps.ethicsAndRisk.studyProcedures.Biosafety.desc" />
              }
              w="30%"
              data={[
                {
                  value: 'yes',
                  label: (
                    <Center style={{ gap: 10 }}>
                      Yes
                      {form.getValues().ethics?.biosafety_risk === 'yes' && (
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
                      {form.getValues().ethics?.biosafety_risk === 'no' && (
                        <IconCheck />
                      )}
                    </Center>
                  ),
                },
              ]}
              key={form.key('ethics.biosafety_risk')}
              {...form.getInputProps('ethics.biosafety_risk')}
            />
          </Stack>
        </Paper>
      </ReduxFormGroupField>
    </>
  );
}
