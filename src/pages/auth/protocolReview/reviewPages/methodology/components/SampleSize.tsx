import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Grid, Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function SampleSize() {
  const { methodology } = useSelector(selectProtocolReview);
  return (
    <Stack fz="body_m" fw={500}>
      <ReduxViewGroupComponent
        label={
          <Text>
            <Translation tkey="protocols.steps.methodology.sampleSize.title" />
          </Text>
        }
        reference="sample_size"
        reduxState={methodology}
      >
        <Paper bg="gray.0" radius="md">
          <Grid gutter={0}>
            <Grid.Col span={6}>
              <ReduxViewComponent
                reference="sample_size_local"
                reduxState={methodology}
                type="number"
                label={
                  <Translation tkey="protocols.steps.methodology.sampleSize.inputs.nepalSampleSize.label" />
                }
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <ReduxViewComponent
                reference="sample_size_global"
                reduxState={methodology}
                type="number"
                label={
                  <Translation tkey="protocols.steps.methodology.sampleSize.inputs.globalSampleSize.label" />
                }
              />
            </Grid.Col>
            <Grid.Col span={12}>
              <ReduxViewComponent
                reference="sample_size_file"
                reduxState={methodology}
                type="file"
                label={
                  <Translation tkey="protocolReview.tabs.methodology.sampleSizeFile.label" />
                }
              />
            </Grid.Col>
            <Grid.Col span={12}>
              <ReduxViewComponent
                reference="sample_size_justification"
                reduxState={methodology}
                type="rich-text"
                label={
                  <Translation tkey="protocols.steps.methodology.sampleSize.inputs.description.label" />
                }
              />
            </Grid.Col>
          </Grid>
        </Paper>
      </ReduxViewGroupComponent>
    </Stack>
  );
}
