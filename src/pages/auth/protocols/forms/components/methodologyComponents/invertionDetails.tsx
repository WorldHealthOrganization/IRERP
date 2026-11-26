import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Paper, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';
const { useProtocolFormContext } = protocolFormContext;
export default function InvertionDetails() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();
  const {
    form: { methodology },
  } = useSelector(selectProtocol);
  const descVisbility = [
    'randomized_parallel_group_active_controlled_trial',
    'non_randomized_placebo_controlled_trial',
    'non_randomized_active_controlled_trial',
    'randomized_parallel_group_placebo_controlled_trial',
  ];
  const studyDesign = form.getValues().methodology?.study_design;
  return (
    <ReduxFormGroupField
      reference="intervention_detail"
      reduxState={methodology}
      label={
        <Text fz="body_m" fw={600}>
          <Translation tkey="protocols.steps.methodology.invertionDetails.title" />
        </Text>
      }
    >
      <Stack gap={0} mb={rem(16)}>
        <Paper bg="gray.0" p={rem(16)}>
          <ReduxFormField
            reference="intervention_name"
            reduxState={methodology}
            withAsterisk
            description={
              <Translation tkey="protocols.steps.methodology.invertionDetails.inputs.invertionName.desc" />
            }
            id="methodology.intervention_name"
            maxLength={255}
            type="text"
            label={
              <Translation tkey="protocols.steps.methodology.invertionDetails.inputs.invertionName.label" />
            }
            placeholder={t(
              'protocols.steps.methodology.invertionDetails.inputs.invertionName.label',
            )}
            {...form.getInputProps('methodology.intervention_name')}
            mb={rem(16)}
          />

          <ReduxFormField
            reference="intervention_description"
            reduxState={methodology}
            withAsterisk
            id="methodology.intervention_description"
            type="textarea"
            label={
              <Translation tkey="protocols.steps.methodology.invertionDetails.inputs.invertionDesc.label" />
            }
            description={
              <Translation tkey="protocols.steps.methodology.invertionDetails.inputs.invertionDesc.desc" />
            }
            placeholder={t(
              'protocols.steps.methodology.invertionDetails.inputs.invertionDesc.placeholder',
            )}
            autosize={true}
            maxRows={5}
            {...form.getInputProps('methodology.intervention_description')}
            mb={rem(16)}
          />
          {descVisbility.includes(studyDesign as string) && (
            <ReduxFormField
              reference="intervention_control_arm_desc"
              reduxState={methodology}
              id="methodology.intervention_control_arm_desc"
              type="textarea"
              withAsterisk
              description={
                <Translation tkey="protocols.steps.methodology.invertionDetails.inputs.controlArmDesc.desc" />
              }
              label={
                <Translation tkey="protocols.steps.methodology.invertionDetails.inputs.controlArmDesc.label" />
              }
              helperText={t(
                'protocols.steps.methodology.invertionDetails.inputs.controlArmDesc.helperText',
              )}
              placeholder={t(
                'protocols.steps.methodology.invertionDetails.inputs.controlArmDesc.placeholder',
              )}
              {...form.getInputProps(
                'methodology.intervention_control_arm_desc',
              )}
              mb={rem(16)}
            />
          )}
        </Paper>
      </Stack>
    </ReduxFormGroupField>
  );
}
