import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { Center, Container, Divider, rem, Text, Title } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { IconCheck } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { useCountryData } from '../implementationPlanComponents/hooks/useCountryData';
import { removeAllInstitutionalFieldExceptFirst } from '../implementationPlanComponents/utils/institutionAddRemove.utils';
import { DataDescription } from './dataDescription';
import DataMonitoring from './dataMonitoring';
import InclusionExclusionCriteria from './inclusionExclusionCriteria';
import InvertionDetails from './invertionDetails';
import PrimaryOutcome from './primaryOutcome';
import RandomizationDetails from './RandomizationDetails';
import SampleSize from './sampleSize';
import SecondaryOutcome from './secondaryOutcome';
import StudyDesignSection from './studyDesignSection';
const { useProtocolFormContext } = protocolForm;

export default function MethodologyFields() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const generalSettings = useAppSettings('general');
  const {
    form: { methodology },
  } = useSelector(selectProtocol);
  const { getCountryIdByCode } = useCountryData();

  const studyTypeInput = form.getInputProps('methodology.study_type');

  // Runs only when the user switches the study type. A form.watch would also
  // fire when a saved draft is loaded (setValues), clearing its study design,
  // randomization and research countries.
  const onStudyTypeChange = (value: string) => {
    const previousValue = form.getValues().methodology?.study_type;
    studyTypeInput.onChange(value);
    if (value === previousValue) return;
    const homeCountry = generalSettings?.settings?.system_country;
    form.setFieldValue('methodology.study_design', '');
    if (value === 'observational') {
      form.setFieldValue('methodology.masking', null);
      form.setFieldValue('methodology.trial_phase', null);
      form.setFieldValue('methodology.is_clinical_trial', 'no');
      form.setFieldValue('implementation_plan.is_multisite', 'no');
      form.setFieldValue('implementation_plan.is_multi_country_research', 'no');
      if (homeCountry) {
        const id = getCountryIdByCode(homeCountry as string);
        if (id) {
          form.setFieldValue('implementation_plan.research_countries', [
            String(id),
          ]);
        }
      }
      removeAllInstitutionalFieldExceptFirst(form);
    } else {
      form.setFieldValue(
        'implementation_plan.is_multi_country_research',
        'yes',
      );
      form.setFieldValue('implementation_plan.research_countries', []);
    }
  };

  return (
    <Container
      size="lg"
      bg="white"
      p="xl"
      classNames={{
        root: 'rounded-[--mantine-radius-xl]',
      }}
    >
      <Title order={5} fw={600}>
        <Translation tkey="protocols.steps.methodology.title" />
      </Title>
      <Text fz="body_s" c="dimmed">
        <Translation tkey="protocols.steps.methodology.desc" />
      </Text>
      <Divider my={rem(16)} />
      <ReduxFormField
        reference="study_type"
        reduxState={methodology}
        id="methodology."
        type="segmented"
        withAsterisk
        className="mt-2"
        description="Choose between observational (cross-sectional surveys, case-control, cohort studies, qualitative) and interventional study (clinical trials)."
        label={
          <Translation tkey="protocols.steps.methodology.inputs.studyConducted.label" />
        }
        defaultChecked="Observational"
        data={[
          {
            value: 'observational',
            label: (
              <Center style={{ gap: 10 }}>
                Observational
                {form.getValues().methodology?.study_type ===
                  'observational' && <IconCheck />}
              </Center>
            ),
          },
          {
            value: 'interventional',
            label: (
              <Center style={{ gap: 10 }}>
                Interventional
                {form.getValues().methodology?.study_type ===
                  'interventional' && <IconCheck />}
              </Center>
            ),
          },
        ]}
        {...studyTypeInput}
        onChange={onStudyTypeChange}
        mb="md"
      />
      <StudyDesignSection />
      <RandomizationDetails />
      <InclusionExclusionCriteria />
      <SampleSize />
      {form.getValues().methodology?.study_type === 'interventional' && (
        <InvertionDetails />
      )}
      <PrimaryOutcome />
      <SecondaryOutcome />
      <DataDescription />
      <DataMonitoring />
    </Container>
  );
}
