import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Divider, Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function RandomizationDetails() {
  const { methodology } = useSelector(selectProtocolReview);

  return (
    <ReduxViewGroupComponent
      label={
        <Text>
          <Translation tkey="protocols.steps.methodology.randomizationDetails.title" />
        </Text>
      }
      reference="randomization_details"
      reduxState={methodology}
    >
      <Stack fz="body_m" fw={500}>
        <Paper bg="gray.0" radius="md" p="md">
          <Stack>
            <ReduxViewComponent
              reference="allocation_concealment"
              reduxState={methodology}
              type="text"
              label={
                <Translation tkey="protocols.steps.methodology.randomizationDetails.inputs.sequenceConcealment.viewLabel" />
              }
            />
            <ReduxViewComponent
              reference="sequence_generator"
              reduxState={methodology}
              type="text"
              label={
                <Translation tkey="protocols.steps.methodology.randomizationDetails.inputs.sequenceGeneration.viewLabel" />
              }
            />
          </Stack>
          <Divider my="sm" />
        </Paper>
      </Stack>
    </ReduxViewGroupComponent>
  );
}
