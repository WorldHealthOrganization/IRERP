import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import { Grid, Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function InclusionExclusion() {
  const { methodology } = useSelector(selectProtocolReview);

  return (
    <Stack>
      <ReduxViewGroupComponent
        label={
          <Text fz="body_s" fw={500}>
            <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.inclusionCriteria.title" />
          </Text>
        }
        reference="inclusion_criteria"
        reduxState={methodology}
      >
        <Paper radius="md" bg="gray.0">
          <Stack gap={0}>
            <Grid>
              <Grid.Col span={4}>
                <ReduxViewComponent
                  reference="inclusion_sex"
                  reduxState={methodology}
                  type="text"
                  label={
                    <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.sexOfParticipants.label" />
                  }
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <ReduxViewComponent
                  reference="inclusion_min_age"
                  reduxState={methodology}
                  type="number"
                  label={
                    <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.minimumParticipantAge.label" />
                  }
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <ReduxViewComponent
                  reference="inclusion_max_age"
                  reduxState={methodology}
                  type="number"
                  label={
                    <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.maximumParticipantAge.label" />
                  }
                />
              </Grid.Col>
            </Grid>
            <ReduxViewComponent
              reference="inclusive_demographics"
              reduxState={methodology}
              type="text"
              label={
                <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.inclusionCriteria.viewLabel" />
              }
            />
          </Stack>
        </Paper>
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocols.steps.methodology.inclusionExclusion.inputs.exclusionCriteria.title" />
        </Text>
        <Paper radius="md" bg="gray.0">
          <Stack gap={0}>
            <ReduxViewComponent
              reference="exclusive_demographics"
              reduxState={methodology}
              type="text"
              label={
                <Translation tkey="protocolReview.tabs.methodology.exclusion.label" />
              }
            />
          </Stack>
        </Paper>
      </ReduxViewGroupComponent>
    </Stack>
  );
}
