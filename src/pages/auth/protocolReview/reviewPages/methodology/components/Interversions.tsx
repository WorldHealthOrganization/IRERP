import { IMethodology } from '@/interface/protocol.interface';
import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Divider, Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function Interventions({
  methodologyData,
}: {
  methodologyData: IMethodology;
}) {
  const { methodology } = useSelector(selectProtocolReview);
  return (
    <ReduxViewGroupComponent
      label={
        <Text>
          <Translation tkey="protocols.steps.methodology.invertionDetails.title" />
        </Text>
      }
      reference="intervention_detail"
      reduxState={methodology}
    >
      <Stack fz="body_m" fw={500}>
        <Paper bg="gray.0" radius="md">
          <Stack>
            <ReduxViewComponent
              reference="intervention_name"
              reduxState={methodology}
              type="text"
              label={
                <Translation tkey="protocols.steps.methodology.invertionDetails.inputs.invertionName.label" />
              }
            />
            <ReduxViewComponent
              reference="intervention_description"
              reduxState={methodology}
              type="text"
              label={
                <Translation tkey="protocols.steps.methodology.invertionDetails.inputs.invertionDesc.label" />
              }
            />
            {methodologyData?.intervention_control_arm_desc && (
              <ReduxViewComponent
                reference="intervention_control_arm_desc"
                reduxState={methodology}
                type="text"
                label={
                  <Translation tkey="protocols.steps.methodology.invertionDetails.inputs.controlArmDesc.label" />
                }
              />
            )}
          </Stack>
        </Paper>
        <Divider mb="sm" />
      </Stack>
    </ReduxViewGroupComponent>
  );
}
