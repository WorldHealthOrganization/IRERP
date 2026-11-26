import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import useTranslation from '@hooks/useTranslation';
import { Grid, Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function AnticipatedDate() {
  const { t } = useTranslation();
  const { implementation_plan } = useSelector(selectProtocolReview);

  return (
    <ReduxViewGroupComponent
      label={
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocolReview.tabs.implementationPlan.timeline.title" />
        </Text>
      }
      reference="timeline"
      reduxState={implementation_plan}
    >
      <Stack mb="sm">
        <Paper radius="md" bg="gray.0">
          <Grid gutter={0}>
            <Grid.Col span={4}>
              <ReduxViewComponent
                reduxState={implementation_plan}
                reference="enrollment_start_date"
                type="date"
                label={t(
                  'protocolReview.tabs.implementationPlan.timeline.dateOfFirstEnrollment',
                )}
              />
            </Grid.Col>

            <Grid.Col span={4}>
              <ReduxViewComponent
                reduxState={implementation_plan}
                reference="enrollment_completion_date"
                type="date"
                label={t(
                  'protocolReview.tabs.implementationPlan.timeline.enrollmentCompletionDate',
                )}
              />
            </Grid.Col>

            <Grid.Col span={4}>
              <ReduxViewComponent
                reduxState={implementation_plan}
                reference="study_completion_date"
                type="date"
                label={t(
                  'protocolReview.tabs.implementationPlan.timeline.studyCompletionDate',
                )}
              />
            </Grid.Col>
          </Grid>
        </Paper>
      </Stack>
    </ReduxViewGroupComponent>
  );
}
