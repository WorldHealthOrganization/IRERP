import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormGenerator, { TFieldSet } from '@components/Form';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Grid, GridCol, Paper, rem, Stack, Text } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function SampleSize() {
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
            id: 'methodology.sample_size_local',
            reference: 'sample_size_local',
            type: 'number',
            withAsterisk: true,
            maxLength: 9,
            span: 6,
            label: (
              <Translation tkey="protocols.steps.methodology.sampleSize.inputs.nepalSampleSize.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.sampleSize.inputs.nepalSampleSize.placeholder',
            ),
          },
          {
            id: 'methodology.sample_size_global',
            reference: 'sample_size_global',
            type: 'number',
            maxLength: 9,
            span: 6,
            label: (
              <Translation tkey="protocols.steps.methodology.sampleSize.inputs.globalSampleSize.label" />
            ),
            placeholder: t(
              'protocols.steps.methodology.sampleSize.inputs.globalSampleSize.placeholder',
            ),
          },
          {
            id: 'methodology.sample_size_justification',
            reference: 'sample_size_justification',
            type: 'rich-text',
            withToolbar: true,
            withBubbleMenu: false,
            withAsterisk: true,
            span: 12,
            label: (
              <Translation tkey="protocols.steps.methodology.sampleSize.inputs.description.label" />
            ),
            description: (
              <Translation tkey="protocols.steps.methodology.sampleSize.inputs.description.desc" />
            ),
            autosize: false,
            minRows: 4,
            styles: {
              input: {
                height: '200px',
                overflow: 'auto',
              },
            },
            placeholder: t(
              'protocols.steps.methodology.inclusionExclusion.inputs.inclusionCriteria.placeholder',
            ),
          },
        ],
      },
    ],
    [t],
  );
  const visible = form.getValues().methodology.sample_size_not_applicable;
  form.watch('methodology.sample_size_not_applicable', () => {
    if (visible) {
      form.setFieldValue('methodology.sample_size_file', []);
    }
  });
  return (
    <ReduxFormGroupField
      reference="sample_size"
      reduxState={methodology}
      label={
        <Text fw={600} fz="body_m">
          <Translation tkey="protocols.steps.methodology.sampleSize.title" />
        </Text>
      }
    >
      <Stack gap={0} mb={rem(16)}>
        <Text c="dimmed" fz="caption_l">
          <Translation tkey="protocols.steps.methodology.sampleSize.desc" />
        </Text>

        <Paper bg="gray.0" p={rem(16)}>
          <FormGenerator
            reduxState={methodology}
            fields={fieldSets}
            form={form}
          />
          <Grid align="center">
            <GridCol span={9}>
              <Text fw={600} fz="body_m">
                Sampling Units/Flow Chart.
              </Text>
            </GridCol>
            <GridCol span={3}>
              <ReduxFormField
                reference="sample_size_not_applicable"
                reduxState={methodology}
                id="methodology.sample_size_not_applicable"
                label="Not applicable"
                type="switch"
                {...form.getInputProps(
                  'methodology.sample_size_not_applicable',
                  {
                    type: 'checkbox',
                  },
                )}
              />
            </GridCol>
          </Grid>
          {!visible && (
            <ReduxFormField
              reference="sample_size_file"
              reduxState={methodology}
              id="methodology.sample_size_file"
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
                label: '!hidden',
              }}
              containerClassName="!py-0 !my-0"
              key={form.key('methodology.sample_size_file')}
              {...form.getInputProps('methodology.sample_size_file')}
              buttonContent={
                <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlan.buttonLabel" />
              }
            />
          )}
        </Paper>
      </Stack>
    </ReduxFormGroupField>
  );
}
