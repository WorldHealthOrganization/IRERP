import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormGenerator, { TFieldSet } from '@components/Form';
import ReduxFormField from '@components/Form/ReduxFormField';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import {
  Center,
  Grid,
  GridCol,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconAsterisk, IconCheck } from '@tabler/icons-react';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function DataMonitoring() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const t = useTranslation();
  form.watch('methodology.data_monitoring_not_applicable', ({ value }) => {
    if (value) {
      form.setFieldValue('methodology.data_monitoring_file', []);
    }
  });
  form.watch('methodology.has_data_monitoring', ({ value }) => {
    if (value === 'no') {
      form.setFieldValue('methodology.data_monitoring_description', '');
      form.setFieldValue('methodology.data_monitoring_file', []);
      form.setFieldValue('methodology.data_monitoring_not_applicable', false);
    }
  });
  const {
    form: { methodology },
  } = useSelector(selectProtocol);
  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        fields: [
          {
            span: 6,
            id: 'methodology.has_data_monitoring',
            reference: 'has_data_monitoring',
            type: 'segmented',
            label: (
              <Translation tkey="protocols.steps.methodology.dataDescription.dataMonitoring.label" />
            ),
            fullWidth: true,
            withBubbleMenu: false,
            className: 'w-1/2',
            data: [
              {
                value: 'yes',
                label: (
                  <Center style={{ gap: 10 }}>
                    <Text>Yes</Text>
                    {form.getValues().methodology?.has_data_monitoring ===
                      'yes' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'no',
                label: (
                  <Center style={{ gap: 10 }}>
                    <Text>No</Text>
                    {form.getValues().methodology?.has_data_monitoring ===
                      'no' && <IconCheck />}
                  </Center>
                ),
              },
            ],
          },
          ...(spreadOnCondition(
            form.getValues().methodology?.has_data_monitoring === 'yes',
            [
              {
                id: 'methodology.data_monitoring_description',
                reference: 'data_monitoring_description',
                type: 'rich-text',
                withToolbar: true,
                withBubbleMenu: false,
                withAsterisk: true,
                span: 12,
                label: (
                  <Translation tkey="protocols.steps.methodology.dataDescription.dataMonitoring.description.label" />
                ),
                description: (
                  <Translation tkey="protocols.steps.methodology.dataDescription.dataMonitoring.description.desc" />
                ),

                placeholder: t.t(
                  'protocols.steps.methodology.dataDescription.limitation.placeholder',
                ),
              },
            ],
          ) as []),
        ],
      },
    ],
    [form.getValues().methodology?.has_data_monitoring, t],
  );
  const visible = form.getValues().methodology?.data_monitoring_not_applicable;

  return (
    <Stack gap={0} my="md">
      <ReduxFormGroupField
        reference="data_monitoring"
        reduxState={methodology}
        label={
          <Text fw={600} fz="body_m">
            <Translation tkey="protocols.steps.methodology.dataDescription.dataMonitoring.title" />
          </Text>
        }
      >
        <Paper bg="gray.0" p={rem(16)}>
          <FormGenerator
            reduxState={methodology}
            fields={fieldSets}
            form={form}
          />
          {form.getValues().methodology?.has_data_monitoring === 'yes' && (
            <Stack>
              <Grid align="center" pl={'md'}>
                <GridCol span={9}>
                  <Group gap={0}>
                    <Text fw={500} fz="caption_l">
                      <Translation tkey="protocols.steps.methodology.dataDescription.monitoringFile.label" />
                    </Text>
                    <ThemeIcon variant="subtle" c="black">
                      <IconAsterisk size={8} stroke={3} color="red" />
                    </ThemeIcon>
                  </Group>
                </GridCol>
                <GridCol span={3}>
                  <ReduxFormField
                    reference="data_monitoring_not_applicable"
                    reduxState={methodology}
                    id="methodology.data_monitoring_not_applicable"
                    label="Not applicable"
                    type="switch"
                    {...form.getInputProps(
                      'methodology.data_monitoring_not_applicable',
                      {
                        type: 'checkbox',
                      },
                    )}
                  />
                </GridCol>
              </Grid>
              {!visible === true && (
                <ReduxFormField
                  reference="data_monitoring_file"
                  reduxState={methodology}
                  type="file"
                  arrformat
                  DropzoneProps={{
                    accept: {
                      'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                      'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                    },
                    multiple: true,
                  }}
                  classNames={{
                    root: '!py-0 !my-0',
                  }}
                  // withAsterisk
                  containerClassName="!py-0 !my-0"
                  {...form.getInputProps('methodology.data_monitoring_file')}
                  buttonContent={
                    <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlan.buttonLabel" />
                  }
                />
              )}
            </Stack>
          )}
        </Paper>
      </ReduxFormGroupField>
      <ReduxFormField
        reference="limitation_and_bias"
        reduxState={methodology}
        id="methodology.limitation_and_bias"
        type="rich-text"
        withToolbar
        withBubbleMenu={false}
        label={
          <Group gap={0}>
            <Text fw={600} fz="body_m">
              <Translation tkey="protocols.steps.methodology.dataDescription.limitation.label" />
            </Text>
            <ThemeIcon variant="subtle" c="black">
              <IconAsterisk size={8} stroke={3} color="red" />
            </ThemeIcon>
          </Group>
        }
        description={
          <Translation tkey="protocols.steps.methodology.dataDescription.limitation.desc" />
        }
        placeholder={t.t(
          'protocols.steps.methodology.dataDescription.limitation.placeholder',
        )}
        key={form.key('methodology.limitation_and_bias')}
        {...form.getInputProps('methodology.limitation_and_bias')}
      />
    </Stack>
  );
}
