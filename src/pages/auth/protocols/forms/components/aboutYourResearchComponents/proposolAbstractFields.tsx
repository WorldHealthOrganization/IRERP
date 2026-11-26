import type { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormGenerator, { TFieldSet } from '@components/Form';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import useTranslation from '@hooks/useTranslation';
import { Paper, rem, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolFormContext;

export default function ProposolAbstractFields() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation({
    keyPrefix: 'protocols.steps.aboutYourResearch.proposolAbstract',
  });

  const {
    form: { about },
  } = useSelector(selectProtocol);

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        fields: [
          {
            span: 12,
            id: `about.introduction`,
            reference: 'introduction',
            type: 'textarea',
            label: t('inputs.introduction.label'),
            maxRows: 15,
            withAsterisk: true,
            description: t('inputs.introduction.desc'),
            placeholder: t('inputs.introduction.placeholder'),
            helperText: t('inputs.introduction.helperText'),
          },
          {
            span: 12,
            id: `about.objectives`,
            reference: 'objectives',
            type: 'textarea',
            maxRows: 15,
            withAsterisk: true,
            label: t('inputs.studyObjective.label'),
            description: t('inputs.studyObjective.desc'),
            placeholder: t('inputs.studyObjective.placeholder'),
            helperText: t('inputs.studyObjective.helperText'),
          },
          {
            span: 12,
            id: `about.methods`,
            reference: 'methods',
            type: 'textarea',
            maxRows: 15,
            withAsterisk: true,
            label: t('inputs.studyMethod.label'),
            description: t('inputs.studyMethod.desc'),
            placeholder: t('inputs.studyMethod.placeholder'),
            helperText: t('inputs.studyMethod.helperText'),
          },
          {
            span: 12,
            id: `about.expected_outcomes`,
            reference: 'expected_outcomes',
            type: 'textarea',
            maxRows: 15,
            withAsterisk: true,
            label: t('inputs.expectedOutcome.label'),
            description: t('inputs.expectedOutcome.desc'),
            placeholder: t('inputs.expectedOutcome.placeholder'),
            helperText: t('inputs.expectedOutcome.helperText'),
          },
        ],
      },
    ],
    [t],
  );

  return (
    <ReduxFormGroupField
      reference="proposal_summary"
      reduxState={about}
      label={
        <Text fz="body_m" fw={600} mb={rem(8)}>
          {t('title')}
        </Text>
      }
    >
      <Paper bg="gray.0" p={rem(16)} radius="xl">
        <FormGenerator form={form} fields={fieldSets} reduxState={about} />
      </Paper>
    </ReduxFormGroupField>
  );
}
