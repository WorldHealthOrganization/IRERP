import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';

import { Grid, GridCol, Group, Stack, Text, ThemeIcon } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconAsterisk } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
const { useProtocolFormContext } = protocolForm;
export function DataDescription() {
  const form = useProtocolFormContext();
  const {
    form: { methodology },
  } = useSelector(selectProtocol);
  const { t } = useTranslation();
  return (
    <>
      <Stack pt="md">
        <ReduxFormGroupField
          reference="data_description_document"
          reduxState={methodology}
          label={<></>}
        >
          <ReduxFormField
            reference="data_collection"
            reduxState={methodology}
            id="methodology.data_collection"
            type="rich-text"
            withBubbleMenu={false}
            withToolbar
            label={
              <Group gap={0}>
                <Text fw={600} fz="body_m">
                  <Translation tkey="protocols.steps.methodology.dataDescription.dataCollection.label" />
                </Text>
                <ThemeIcon variant="subtle" c="black">
                  <IconAsterisk size={8} stroke={3} color="red" />
                </ThemeIcon>
              </Group>
            }
            description={
              <Translation tkey="protocols.steps.methodology.dataDescription.dataCollection.desc" />
            }
            placeholder={t(
              'protocols.steps.methodology.dataDescription.limitation.placeholder',
            )}
            key={form.key('methodology.data_collection')}
            {...form.getInputProps('methodology.data_collection')}
          />
          <Grid align="center" px={'xs'}>
            <GridCol span={9}>
              <Group gap={0}>
                <Text fw={600} fz="body_m">
                  <Translation tkey="protocols.steps.methodology.dataDescription.addQuestionnaire.title" />
                </Text>
                <ThemeIcon variant="subtle" c="black">
                  <IconAsterisk size={8} stroke={3} color="red" />
                </ThemeIcon>
              </Group>
            </GridCol>
            <GridCol span={3}>
              <ReduxFormField
                reference="add_questionnaire_not_applicable"
                reduxState={methodology}
                id="methodology.add_questionnaire_not_applicable"
                label="Not applicable"
                type="switch"
                {...form.getInputProps(
                  'methodology.add_questionnaire_not_applicable',
                  {
                    type: 'checkbox',
                  },
                )}
              />
            </GridCol>
          </Grid>
          {!form.getValues().methodology.add_questionnaire_not_applicable && (
            <ReduxFormField
              reference="add_questionnaire"
              reduxState={methodology}
              id="methodology.add_questionnaire"
              type="file"
              arrformat
              description={
                <Translation tkey="protocols.steps.methodology.dataDescription.addQuestionnaire.desc" />
              }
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
              key={form.key('methodology.add_questionnaire')}
              {...form.getInputProps('methodology.add_questionnaire')}
              buttonContent={
                <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlan.buttonLabel" />
              }
            />
          )}
        </ReduxFormGroupField>

        <ReduxFormField
          reference="data_analysis"
          reduxState={methodology}
          id="methodology.data_analysis"
          type="rich-text"
          withBubbleMenu={false}
          withToolbar
          label={
            <Group gap={0}>
              <Text fw={600} fz="body_m">
                <Translation tkey="protocols.steps.methodology.dataDescription.dataAnalysis.label" />
              </Text>
              <ThemeIcon variant="subtle" c="black">
                <IconAsterisk size={8} stroke={3} color="red" />
              </ThemeIcon>
            </Group>
          }
          description={
            <Translation tkey="protocols.steps.methodology.dataDescription.dataAnalysis.desc" />
          }
          placeholder={t(
            'protocols.steps.methodology.dataDescription.limitation.placeholder',
          )}
          key={form.key('methodology.data_analysis')}
          {...form.getInputProps('methodology.data_analysis')}
        />

        <ReduxFormField
          reference="data_management"
          reduxState={methodology}
          id="methodology.data_management"
          type="rich-text"
          withBubbleMenu={false}
          withToolbar
          label={
            <Group gap={0}>
              <Text fw={600} fz="body_m">
                <Translation tkey="protocols.steps.methodology.dataDescription.dataManagement.label" />
              </Text>
              <ThemeIcon variant="subtle" c="black">
                <IconAsterisk size={8} stroke={3} color="red" />
              </ThemeIcon>
            </Group>
          }
          description={
            <Translation tkey="protocols.steps.methodology.dataDescription.dataManagement.desc" />
          }
          placeholder={t(
            'protocols.steps.methodology.dataDescription.limitation.placeholder',
          )}
          key={form.key('methodology.data_management')}
          {...form.getInputProps('methodology.data_management')}
        />
      </Stack>
    </>
  );
}
