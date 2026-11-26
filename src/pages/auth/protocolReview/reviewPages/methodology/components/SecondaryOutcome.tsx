import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function SecondaryOutcome() {
  const { methodology } = useSelector(selectProtocolReview);

  return (
    <Stack>
      <ReduxViewGroupComponent
        label={
          <Text fz="body_s" fw={500}>
            <Translation tkey="protocolReview.tabs.methodology.secondaryOutcome.label" />
          </Text>
        }
        reference="secondary_outcome"
        reduxState={methodology}
      >
        <Stack mb="md">
          {Array.isArray(methodology?.secondary_outcomes?.value) &&
          methodology?.secondary_outcomes?.value?.length > 0 ? (
            methodology?.secondary_outcomes?.value?.map((item, index) => (
              <Paper radius="md" bg="gray.0" key={index}>
                <ReduxViewComponent
                  reference="name"
                  reduxState={item}
                  type="text"
                  label={
                    <Translation tkey="protocols.steps.methodology.secondaryOutcome.inputs.secondaryOutcomeName.label" />
                  }
                />
                <ReduxViewComponent
                  reference="metric"
                  reduxState={item}
                  type="text"
                  label={
                    <Translation tkey="protocols.steps.methodology.secondaryOutcome.inputs.secondaryOucomeMetric.viewLabel" />
                  }
                />
                <ReduxViewComponent
                  reference="time_frame"
                  reduxState={item}
                  type="text"
                  label={
                    <Translation tkey="protocols.steps.methodology.secondaryOutcome.inputs.secondaryOutcomeTimepoint.label" />
                  }
                />
              </Paper>
            ))
          ) : (
            <Text c="dimmed">
              <Translation tkey="protocolReview.tabs.methodology.secondaryOutcome.noData" />
            </Text>
          )}
        </Stack>
      </ReduxViewGroupComponent>
    </Stack>
  );
}
