import { Card, Grid, rem, Stack } from '@mantine/core';
import ProtocolActivityTimeline from './ActivityTimeline';
import ProtocolSummaryContent from './SummaryContent';
import SummaryStatusbar from './components/SummaryStatusbar';

export default function ProtocolReviewSummary() {
  return (
    <>
      <Stack gap={rem(8)}>
        <SummaryStatusbar />
        <Card radius="xxl" bg="white" p={rem(24)}>
          <Grid>
            <Grid.Col span={4}>
              <ProtocolActivityTimeline />
            </Grid.Col>
            <Grid.Col span={8}>
              <ProtocolSummaryContent />
            </Grid.Col>
          </Grid>
        </Card>
      </Stack>
    </>
  );
}
