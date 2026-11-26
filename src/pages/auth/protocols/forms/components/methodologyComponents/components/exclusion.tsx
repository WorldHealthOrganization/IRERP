import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormGenerator, { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Paper, rem, Stack, Text } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function ExclusionCriteria() {
  const form = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { methodology },
  } = useSelector(selectProtocol);
  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        fields: [
          {
            id: 'methodology.exclusive_demographics',
            reference: 'exclusive_demographics',
            type: 'textarea',
            span: 12,
            label: (
              <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.exclusionCriteria.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.inclusionExclusion.inputs.exclusionCriteria.placeholder',
            ),
            withAsterisk: true,
          },
        ],
      },
    ],
    [form.getValues().methodology?.exclusion_sex, t],
  );
  return (
    <Stack gap={0} mb={rem(16)}>
      <Stack>
        <Text fw={600} fz="body_m" pt="sm">
          <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.exclusionCriteria.title" />
        </Text>
        <Text c="dimmed" fz="caption_l">
          <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.exclusionCriteria.desc" />
        </Text>
      </Stack>

      <Paper bg="gray.0" p={rem(16)}>
        <FormGenerator
          reduxState={methodology}
          fields={fieldSets}
          form={form}
        />
      </Paper>
    </Stack>
  );
}
