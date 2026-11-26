import { DropdownType } from '@/interface/dropdown.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormGenerator, { TFieldSet } from '@components/Form';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useTranslation from '@hooks/useTranslation';
import { Paper, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;
export default function RandomizationDetailsComponent() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { methodology },
  } = useSelector(selectProtocol);

  const [sequenceGeneratorOptions, { isLoading }] = useDropdownOptions({
    type: DropdownType.SEQUENCE_GENERATOR,
  });
  const [sequenceOptions] = useDropdownOptions({
    type: DropdownType.ALLOCATION_CONCEALED,
  });
  form.watch('methodology.allocation_concealment', ({ value }) => {
    if (typeof value === 'string' && value.toUpperCase() !== 'OTHER') {
      form.setFieldValue('methodology.allocation_concealment_other', '');
    }
  });
  form.watch('methodology.sequence_generator', ({ value }) => {
    if (typeof value === 'string' && value.toUpperCase() !== 'OTHER') {
      form.setFieldValue('methodology.sequence_generator_other', '');
    }
  });
  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        fields: [
          {
            id: 'methodology.allocation_concealment',
            type: 'select',
            withAsterisk: true,
            description: (
              <Translation tkey="protocols.steps.methodology.randomizationDetails.inputs.sequenceConcealed.desc" />
            ),
            span: 12,
            reference: 'allocation_concealment',
            label: (
              <Translation tkey="protocols.steps.methodology.randomizationDetails.inputs.sequenceConcealment.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.randomizationDetails.inputs.sequenceConcealment.placeholder',
            ),
            loading: isLoading,
            data: sequenceOptions?.concat({
              label: 'other',
              value: 'OTHER',
              key: 'OTHER',
            }),
            allowDeselect: true,
          },
          ...(spreadOnCondition(
            form.getValues().methodology.allocation_concealment == 'OTHER',
            [
              {
                span: 12,
                id: 'methodology.allocation_concealment_other',
                reference: 'allocation_concealment_other',
                withAsterisk: true,
                type: 'text',
                label: (
                  <Translation tkey="protocols.steps.methodology.randomizationDetails.inputs.sequenceConcealed.label" />
                ),
                Placeholder: t(
                  'protocols.steps.methodology.randomizationDetails.inputs.sequenceConcealed.placeholder',
                ),
              },
            ],
          ) as []),

          {
            id: 'methodology.sequence_generator',
            type: 'select',
            reference: 'sequence_generator',
            description: (
              <Translation tkey="protocols.steps.methodology.randomizationDetails.inputs.sequenceGeneration.desc" />
            ),
            span: 12,
            label: (
              <Translation tkey="protocols.steps.methodology.randomizationDetails.inputs.sequenceGeneration.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.randomizationDetails.inputs.sequenceGeneration.placeholder',
            ),
            loading: isLoading,
            data: sequenceGeneratorOptions?.concat({
              label: 'other',
              value: 'OTHER',
              key: 'OTHER',
            }),
            allowDeselect: true,
          },
          ...(spreadOnCondition(
            form.getValues().methodology.sequence_generator == 'OTHER',
            [
              {
                span: 12,
                id: 'methodology.sequence_generator_other',
                type: 'text',
                reference: 'sequence_generator_other',
                label: (
                  <Translation tkey="protocols.steps.methodology.randomizationDetails.inputs.sequenceGenerated.label" />
                ),
                Placeholder: t(
                  'protocols.steps.methodology.randomizationDetails.inputs.sequenceGenerated.placeholder',
                ),
                withAsterisk: true,
              },
            ],
          ) as []),
        ],
      },
    ],
    [
      form.getValues().methodology.allocation_concealment,
      form.getValues().methodology.sequence_generator,
      isLoading,
      sequenceOptions,
      sequenceGeneratorOptions,
      t,
    ],
  );
  return (
    <ReduxFormGroupField
      reference="randomization_details"
      reduxState={methodology}
      label={
        <Text fw={500} fz="body_m">
          <Translation tkey="protocols.steps.methodology.randomizationDetails.title" />
        </Text>
      }
    >
      <Stack gap={0} mb={rem(16)}>
        <Text c="dimmed" fz="caption_l">
          <Translation tkey="protocols.steps.methodology.randomizationDetails.desc" />
        </Text>
        <Paper bg="gray.0" p={rem(16)}>
          <FormGenerator
            reduxState={methodology}
            fields={fieldSets}
            form={form}
          />
        </Paper>
      </Stack>
    </ReduxFormGroupField>
  );
}
