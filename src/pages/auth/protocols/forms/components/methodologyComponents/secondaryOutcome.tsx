import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormGenerator, { TFieldSet } from '@components/Form';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Button,
  Divider,
  Flex,
  Grid,
  GridCol,
  Paper,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconPlus, IconX } from '@tabler/icons-react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function SecondaryOutcome() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { methodology },
  } = useSelector(selectProtocol);
  const theme = useMantineTheme();

  const addSecondaryOutcomeFields = () => {
    if (!form.getValues().methodology.secondary_outcomes) {
      form.setFieldValue('methodology.secondary_outcomes', []);
    }

    form.insertListItem('methodology.secondary_outcomes', {
      type: 'secondary',
      name: '',
      method: '',
      time_frame: '',
    });
  };

  const removeSecondaryOutcomeFields = (index: number) => {
    form.removeListItem('methodology.secondary_outcomes', index);
  };
  const SecondaryOutcomevisibility =
    !form.values.methodology.secondary_outcome_not_applicable;
  return (
    <>
      <Grid align="center">
        <GridCol span={9}>
          <Text fw={600} fz="body_m">
            {/* Secondary Outcomes */}
            <Translation
              tkey="protocols.steps.methodology.secondaryOutcome.title"
              // @ts-expect-error Text is a valid component
              components={{
                Text: <Text component="span" c="dimmed" fz="caption_l" />,
              }}
            />
          </Text>
        </GridCol>
        <GridCol span={3}>
          <ReduxFormField
            reference="secondary_outcome_not_applicable"
            reduxState={methodology}
            id="methodology.secondary_outcome_not_applicable"
            label="Not applicable"
            type="switch"
            {...form.getInputProps(
              'methodology.secondary_outcome_not_applicable',
              {
                type: 'checkbox',
              },
            )}
          />
        </GridCol>
      </Grid>
      <ReduxFormGroupField
        reference="secondary_outcome"
        reduxState={methodology}
      >
        {SecondaryOutcomevisibility && (
          <Stack mb={rem(16)} gap={0}>
            <Text c="dimmed" fz="caption_l">
              {/* You can add up to 5 secondary outcomes */}
              <Translation tkey="protocols.steps.methodology.secondaryOutcome.desc" />
            </Text>
          </Stack>
        )}

        {(form.getValues().methodology?.secondary_outcomes || []).map(
          (_, index: number) => {
            const fields: TFieldSet[] = [
              {
                fields: [
                  {
                    id: `methodology.secondary_outcomes.${index}.name`,
                    reference: `secondary_outcomes.${index}.name`,
                    type: 'text',
                    withAsterisk: true,
                    description: (
                      <Translation tkey="protocols.steps.methodology.secondaryOutcome.inputs.secondaryOutcomeName.desc" />
                    ),
                    span: 12,
                    label: (
                      <Translation tkey="protocols.steps.methodology.secondaryOutcome.inputs.secondaryOutcomeName.label" />
                    ),
                    placeholder: t(
                      'protocols.steps.methodology.secondaryOutcome.inputs.secondaryOutcomeName.placeholder',
                    ),
                    maxLength: 255,
                    helperText: (
                      <Translation tkey="protocols.steps.methodology.secondaryOutcome.inputs.secondaryOutcomeName.helperText" />
                    ),
                    key: form.key(
                      `methodology.secondary_outcomes.${index}.name`,
                    ),
                  },
                  {
                    id: `methodology.secondary_outcomes.${index}.metric`,
                    reference: `secondary_outcomes.${index}.metric`,
                    type: 'text',
                    withAsterisk: true,
                    description: (
                      <Translation tkey="protocols.steps.methodology.secondaryOutcome.inputs.secondaryOucomeMetric.desc" />
                    ),
                    span: 12,
                    label: (
                      <Translation tkey="protocols.steps.methodology.secondaryOutcome.inputs.secondaryOucomeMetric.label" />
                    ),
                    placeholder: t(
                      'protocols.steps.methodology.secondaryOutcome.inputs.secondaryOucomeMetric.placeholder',
                    ),
                    key: form.key(
                      `methodology.secondary_outcomes.${index}.metric`,
                    ),
                  },

                  {
                    id: `methodology.secondary_outcomes.${index}.time_frame`,
                    reference: `secondary_outcomes.${index}.time_frame`,
                    type: 'text',
                    withAsterisk: true,
                    span: 12,
                    label: (
                      <Translation tkey="protocols.steps.methodology.secondaryOutcome.inputs.secondaryOutcomeTimepoint.label" />
                    ),
                    description: (
                      <Translation tkey="protocols.steps.methodology.secondaryOutcome.inputs.secondaryOutcomeTimepoint.desc" />
                    ),
                    placeholder: t(
                      'protocols.steps.methodology.secondaryOutcome.inputs.secondaryOutcomeTimepoint.placeholder',
                    ),
                    key: form.key(
                      `methodology.secondary_outcomes.${index}.time_frame`,
                    ),
                  },
                ],
              },
            ];
            return (
              <Paper bg="gray.0" p={rem(16)} pos="relative" key={index}>
                {form.getValues().methodology?.secondary_outcomes && (
                  <>
                    {index > 0 && <Divider mb="xl" />}
                    <Flex justify="flex-end">
                      <ActionIcon
                        size="sm"
                        variant="subtle"
                        bg="gray.1"
                        right={rem(8)}
                        onClick={() => removeSecondaryOutcomeFields(index)}
                      >
                        <IconX size={16} />
                      </ActionIcon>
                    </Flex>
                  </>
                )}

                <FormGenerator
                  reduxState={methodology}
                  fields={fields}
                  form={form}
                />
              </Paper>
            );
          },
        )}
        {SecondaryOutcomevisibility && (
          <Stack w="fit-content">
            <Button
              variant="outline"
              fz="caption_l"
              mt="sm"
              fw={500}
              radius={theme.radius.xl}
              leftSection={<IconPlus size={16} />}
              onClick={addSecondaryOutcomeFields}
              disabled={
                (form.getValues().methodology?.secondary_outcomes || [])
                  ?.length >= 5
              }
            >
              <Translation tkey="protocols.steps.methodology.secondaryOutcome.btnText" />
            </Button>
          </Stack>
        )}
      </ReduxFormGroupField>
    </>
  );
}
