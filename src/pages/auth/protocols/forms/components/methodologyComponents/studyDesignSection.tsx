import {
  INTERVENTIONAL_STUDY_DESIGN_TYPE_OPTIONS,
  OBSERVATIONAL_STUDY_DESIGN_TYPE_OPTIONS,
} from '@/constants/protocols';
import { DropdownType } from '@/interface/dropdown.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';

import FormGenerator, { TFieldSet } from '@components/Form';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useTranslation from '@hooks/useTranslation';
import { Center, Paper, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import DdaComponent from './components/ddaComponent';
import { isRandomizedStudy } from './RandomizationDetails/utils/randomization.utils';

const { useProtocolFormContext } = protocolForm;

export default function StudyDesignSection() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { methodology },
  } = useSelector(selectProtocol);

  const [maskingOptions, { isLoading }] = useDropdownOptions({
    type: DropdownType.MASKING,
  });
  const [trialPhaseOptions] = useDropdownOptions({
    type: DropdownType.TRIAL_PHASE,
  });
  const [purposeOfStudyOptions] = useDropdownOptions({
    type: DropdownType.PURPOSE_OF_STUDY,
  });

  form.watch('methodology.study_design', ({ value }) => {
    const condn = isRandomizedStudy({
      ...form.getValues().methodology,
      study_design: value,
    });
    if (!condn) {
      form.setFieldValue('methodology.allocation_concealment', null);
      form.setFieldValue('methodology.allocation_concealment_other', '');
      form.setFieldValue('methodology.sequence_generator', null);
      form.setFieldValue('methodology.sequence_generator_other', '');
    }
  });

  form.watch('methodology.dda_approved_file_not_applicable', ({ value }) => {
    if (value === false) {
      form.setFieldValue('methodology.dda_approved_file', undefined);
    }
  });

  const purposeOfStudy = useMemo(
    () => form.getValues().methodology?.purpose_of_study ?? [],
    [form.getValues().methodology?.purpose_of_study],
  );

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        fields: [
          {
            id: 'methodology.study_design',
            type: 'select',
            reference: 'study_design',
            withAsterisk: true,
            description: (
              <Translation tkey="protocols.steps.methodology.studyDesign.inputs.typeOfStudy.desc" />
            ),
            span: 12,
            label: (
              <Translation tkey="protocols.steps.methodology.studyDesign.inputs.typeOfStudy.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.studyDesign.inputs.typeOfStudy.placeholder',
            ),

            data:
              form.getValues().methodology?.study_type === 'interventional'
                ? INTERVENTIONAL_STUDY_DESIGN_TYPE_OPTIONS
                : OBSERVATIONAL_STUDY_DESIGN_TYPE_OPTIONS,
          },
          ...(spreadOnCondition(
            form.getValues().methodology?.study_type === 'interventional',
            [
              {
                span: 6,
                id: 'methodology.is_clinical_trial',
                reference: 'is_clinical_trial',
                type: 'segmented',
                className: 'w-1/2 mt-2',
                withAsterisk: true,
                description: (
                  <Translation tkey="protocols.steps.methodology.studyDesign.inputs.ClinicalTrial.desc" />
                ),
                label: (
                  <Translation tkey="protocols.steps.methodology.studyDesign.inputs.ClinicalTrial.label" />
                ),
                fullWidth: true,
                data: [
                  {
                    value: 'yes',
                    label: (
                      <Center style={{ gap: 10 }}>
                        <Text>Yes</Text>
                        {form.getValues().methodology?.is_clinical_trial ===
                          'yes' && <IconCheck />}
                      </Center>
                    ),
                  },
                  {
                    value: 'no',
                    label: (
                      <Center style={{ gap: 10 }}>
                        <Text>No</Text>
                        {form.getValues().methodology?.is_clinical_trial ===
                          'no' && <IconCheck />}
                      </Center>
                    ),
                  },
                ],
              },
            ],
          ) as []),

          <DdaComponent />,
          ...(spreadOnCondition(
            form.getValues().methodology?.study_design === 'OTHER',
            [
              {
                span: 12,
                id: 'methodology.study_design_other',
                reference: 'study_design_other',
                type: 'textarea',
                withToolbar: true,
                label: (
                  <Translation tkey="protocols.steps.methodology.studyDesign.inputs.studyTypedesc.label" />
                ),
                placeholder: t(
                  'protocols.steps.methodology.studyDesign.inputs.specifyStudyPurpose.placeholder',
                ),
              },
            ],
          ) as []),
          {
            span: 12,
            id: 'methodology.study_design_description',
            reference: 'study_design_description',
            type: 'rich-text',
            withToolbar: true,
            withBubbleMenu: false,
            description: (
              <Translation tkey="protocols.steps.methodology.studyDesign.inputs.studyDesignExplain.desc" />
            ),
            label: (
              <Translation tkey="protocols.steps.methodology.studyDesign.inputs.studyDesignExplain.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.studyDesign.inputs.studyDesignExplain.placeholder',
            ),
          },
          ...(spreadOnCondition(
            form.getValues().methodology?.study_type === 'interventional',
            [
              {
                id: 'methodology.masking',
                type: 'select',
                reference: 'masking',
                span: 12,
                withAsterisk: true,
                description: (
                  <Translation tkey="protocols.steps.methodology.studyDesign.inputs.blindlingMarket.desc" />
                ),
                label: (
                  <Translation tkey="protocols.steps.methodology.studyDesign.inputs.blindlingMarket.label" />
                ),
                placeholder: t(
                  'protocols.steps.methodology.studyDesign.inputs.blindlingMarket.placeholder',
                ),
                loading: isLoading,
                data: maskingOptions,
                helperText: t(
                  'protocols.steps.methodology.studyDesign.inputs.blindlingMarket.helperText',
                ),
              },
              {
                id: 'methodology.trial_phase',
                reference: 'trial_phase',
                type: 'select',
                withAsterisk: true,
                description: (
                  <Translation tkey="protocols.steps.methodology.studyDesign.inputs.trialPhase.desc" />
                ),
                span: 12,
                label: (
                  <Translation tkey="protocols.steps.methodology.studyDesign.inputs.trialPhase.label" />
                ),
                placeholder: t(
                  'protocols.steps.methodology.studyDesign.inputs.trialPhase.placeholder',
                ),
                loading: isLoading,
                data: trialPhaseOptions,
                helperText: t(
                  'protocols.steps.methodology.studyDesign.inputs.trialPhase.helperText',
                ),
              },
            ],
          ) as []),

          {
            id: 'methodology.purpose_of_study',
            type: 'multi-select',
            reference: 'purpose_of_study_value',
            withAsterisk: true,
            description: (
              <Translation tkey="protocols.steps.methodology.studyDesign.inputs.studyPurpose.desc" />
            ),
            span: 12,
            helperText: t(
              'protocols.steps.methodology.studyDesign.inputs.studyPurpose.helperText',
            ),
            label: (
              <Translation tkey="protocols.steps.methodology.studyDesign.inputs.studyPurpose.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.studyDesign.inputs.studyPurpose.placeholder',
            ),
            clearable: true,
            data: purposeOfStudyOptions?.concat({
              value: 'OTHER',
              key: 'OTHER',
              label: 'Other',
            }),
            ...form.getInputProps('methodology.purpose_of_study'),
            manualControl: true,
            onChange: (value: string[]) => {
              form.setFieldValue('methodology.purpose_of_study', value);
              if (!Array.isArray(!value?.includes('OTHER'))) {
                form.setFieldValue('methodology.purpose_of_study_other', '');
              }
            },
          },
          ...(spreadOnCondition(purposeOfStudy.includes('OTHER'), [
            {
              span: 12,
              id: 'methodology.purpose_of_study_other',
              reference: 'purpose_of_study_other',
              type: 'textarea',
              label: (
                <Translation tkey="protocols.steps.methodology.studyDesign.inputs.specifyStudyPurpose.label" />
              ),
              placeholder: t(
                'protocols.steps.methodology.studyDesign.inputs.specifyStudyPurpose.placeholder',
              ),
            },
          ]) as []),
        ],
      },
    ],
    [
      form.getValues().methodology?.study_design,
      form.getValues().methodology?.study_type,
      purposeOfStudy,
      form.getValues().methodology?.trial_phase,
      form.getValues().methodology?.masking,
      isLoading,
      trialPhaseOptions,
      maskingOptions,
      purposeOfStudyOptions,
      DdaComponent,
      t,
    ],
  );

  return (
    <Stack gap={rem(8)}>
      <ReduxFormGroupField
        reference="study_design_group"
        reduxState={methodology}
        label={
          <Text fz="body_m" fw={600}>
            <Translation tkey="protocols.steps.methodology.studyDesign.title" />
          </Text>
        }
      >
        <Paper bg="gray.0" p={rem(16)} mb={rem(16)}>
          <FormGenerator
            fields={fieldSets}
            reduxState={methodology}
            form={form}
          />
        </Paper>
      </ReduxFormGroupField>
    </Stack>
  );
}
