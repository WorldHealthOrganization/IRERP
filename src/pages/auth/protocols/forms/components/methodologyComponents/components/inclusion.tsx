import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormGenerator, { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Center, Paper, Stack, Text } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function InclusionCriteria() {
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
            id: 'methodology.inclusion_sex',
            reference: 'inclusion_sex',
            type: 'segmented',
            withAsterisk: true,
            span: 12,
            label: (
              <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.sexOfParticipants.label" />
            ),

            data: [
              {
                value: 'all',
                label: (
                  <Center style={{ gap: 5 }}>
                    All
                    {form.getValues().methodology?.inclusion_sex === 'all' && (
                      <IconCheck />
                    )}
                  </Center>
                ),
              },
              {
                value: 'male',
                label: (
                  <Center style={{ gap: 5 }}>
                    Male
                    {form.getValues().methodology?.inclusion_sex === 'male' && (
                      <IconCheck />
                    )}
                  </Center>
                ),
              },
              {
                value: 'female',
                label: (
                  <Center style={{ gap: 5 }}>
                    Female
                    {form.getValues().methodology?.inclusion_sex ===
                      'female' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'other',
                label: (
                  <Center style={{ gap: 5 }}>
                    Other
                    {form.getValues().methodology?.inclusion_sex ===
                      'other' && <IconCheck />}
                  </Center>
                ),
              },
            ],
          },

          {
            id: 'methodology.inclusion_min_age',
            reference: 'inclusion_min_age',
            type: 'number',
            maxLength: 3,
            span: 6,
            allowDecimal: false,
            withAsterisk: true,
            label: (
              <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.minimumParticipantAge.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.inclusionExclusion.inputs.minimumParticipantAge.placeholder',
            ),
          },
          {
            id: 'methodology.inclusion_max_age',
            reference: 'inclusion_max_age',
            type: 'number',
            allowDecimal: false,
            maxLength: 3,
            span: 6,
            withAsterisk: true,
            label: (
              <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.maximumParticipantAge.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.inclusionExclusion.inputs.maximumParticipantAge.placeholder',
            ),
          },
          {
            id: 'methodology.inclusive_demographics',
            reference: 'inclusive_demographics',
            type: 'textarea',
            span: 12,
            label: (
              <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.inclusionCriteria.label" />
            ),
            withAsterisk: true,
            placeholder: t(
              'protocols.steps.methodology.inclusionExclusion.inputs.inclusionCriteria.placeholder',
            ),
          },
        ],
      },
    ],
    [form.getValues().methodology?.inclusion_sex, t],
  );
  return (
    <Stack gap={0} mb="md">
      <Stack>
        <Text c="dimmed" fz="caption_l">
          <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.inclusionCriteria.desc" />
        </Text>
      </Stack>
      <Paper bg="gray.0" p="md">
        <FormGenerator
          reduxState={methodology}
          fields={fieldSets}
          form={form}
        />
      </Paper>
    </Stack>
  );
}
