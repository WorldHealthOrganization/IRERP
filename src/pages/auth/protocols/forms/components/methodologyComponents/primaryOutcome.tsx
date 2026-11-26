import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormGenerator, { TFieldSet } from '@components/Form';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Paper, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function PrimaryOutcome() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { methodology },
  } = useSelector(selectProtocol);
  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        fields: [
          {
            id: 'methodology.primary_outcome.name',
            reference: 'primary_outcome.name',
            type: 'text',
            withAsterisk: true,
            description: (
              <Translation tkey="protocols.steps.methodology.primaryOutcome.inputs.name.desc" />
            ),
            span: 12,
            label: (
              <Translation tkey="protocols.steps.methodology.primaryOutcome.inputs.name.label" />
            ),
            maxLength: 255,
            placeholder: t(
              'protocols.steps.methodology.primaryOutcome.inputs.name.placeholder',
            ),

            helperText: (
              <Translation tkey="protocols.steps.methodology.primaryOutcome.inputs.name.helperText" />
            ),
          },
          {
            id: 'methodology.primary_outcome.metric',
            reference: 'primary_outcome.metric',
            type: 'text',
            withAsterisk: true,
            description: (
              <Translation tkey="protocols.steps.methodology.primaryOutcome.inputs.metric.desc" />
            ),
            span: 12,
            label: (
              <Translation tkey="protocols.steps.methodology.primaryOutcome.inputs.metric.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.primaryOutcome.inputs.metric.placeholder',
            ),
          },
          {
            id: 'methodology.primary_outcome.time_frame',
            reference: 'primary_outcome.time_frame',
            type: 'text',
            withAsterisk: true,
            span: 12,
            label: (
              <Translation tkey="protocols.steps.methodology.primaryOutcome.inputs.timePoint.label" />
            ),
            description: t(
              'protocols.steps.methodology.primaryOutcome.inputs.timePoint.desc',
            ),
            placeholder: t(
              'protocols.steps.methodology.primaryOutcome.inputs.timePoint.placeholder',
            ),
          },
        ],
      },
    ],
    [t],
  );

  return (
    <ReduxFormGroupField
      reference="primary_outcome"
      reduxState={methodology}
      label={
        <Text fw={600} fz="body_m">
          <Translation tkey="protocols.steps.methodology.primaryOutcome.title" />
        </Text>
      }
    >
      <Stack gap={0} mb={rem(16)}>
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
