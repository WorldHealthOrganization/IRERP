import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function DataMonitoringView() {
  const { methodology } = useSelector(selectProtocolReview);
  return (
    <Stack>
      <ReduxViewGroupComponent
        label={
          <Text fz="body_s" fw={500}>
            <Translation tkey="protocolReview.tabs.methodology.dataMonitoring.label" />
          </Text>
        }
        reference="data_monitoring"
        reduxState={methodology}
      >
        <Paper bg="gray.0" radius="md">
          <Stack gap={0}>
            <ReduxViewComponent
              reference="has_data_monitoring"
              reduxState={methodology}
              type="boolean"
              label={
                <Translation tkey="protocols.steps.methodology.dataDescription.dataMonitoring.label" />
              }
            />
            {methodology?.has_data_monitoring?.value && (
              <>
                <ReduxViewComponent
                  reference="data_monitoring_description"
                  reduxState={methodology}
                  type="rich-text"
                  label={
                    <Translation tkey="protocols.steps.methodology.dataDescription.dataMonitoring.description.label" />
                  }
                />
                <ReduxViewComponent
                  reference="data_monitoring_file"
                  reduxState={methodology}
                  type="file"
                  label={
                    <Translation tkey="protocolReview.tabs.methodology.dataMonitoringFile.label" />
                  }
                />
              </>
            )}
          </Stack>
        </Paper>
      </ReduxViewGroupComponent>
      <ReduxViewComponent
        reference="limitation_and_bias"
        reduxState={methodology}
        type="rich-text"
        label={
          <Translation tkey="protocols.steps.methodology.dataDescription.limitation.label" />
        }
      />
    </Stack>
  );
}
