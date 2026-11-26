import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function PrimaryOutcome() {
  const { methodology } = useSelector(selectProtocolReview);

  return (
    <Stack>
      <ReduxViewGroupComponent
        label={
          <Text fz="body_s" fw={500}>
            <Translation tkey="protocols.steps.methodology.primaryOutcome.title" />
          </Text>
        }
        reference="primary_outcome"
        reduxState={methodology}
      >
        <Paper radius="md" bg="gray.0">
          <ReduxViewComponent
            reference="primary_outcome.name"
            reduxState={methodology}
            type="text"
            label={
              <Translation tkey="protocols.steps.methodology.primaryOutcome.inputs.name.label" />
            }
          />
          <ReduxViewComponent
            reference="primary_outcome.metric"
            reduxState={methodology}
            type="text"
            label={
              <Translation tkey="protocols.steps.methodology.primaryOutcome.inputs.metric.viewLabel" />
            }
          />
          <ReduxViewComponent
            reference="primary_outcome.time_frame"
            reduxState={methodology}
            type="text"
            label={
              <Translation tkey="protocols.steps.methodology.primaryOutcome.inputs.timePoint.label" />
            }
          />
        </Paper>
      </ReduxViewGroupComponent>
    </Stack>
  );
}
