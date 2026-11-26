import { Grid } from '@mantine/core';
import ActivityTimeline from './components/activityTimeline';
import IrcApplicationAction from './components/IrcApplicationAction';

export default function IrcSummary() {
  return (
    <>
      <Grid align="flex-start" pos={'relative'}>
        <Grid.Col span={4}>
          <ActivityTimeline />
        </Grid.Col>
        <Grid.Col span={8}>
          <IrcApplicationAction />
        </Grid.Col>
      </Grid>
    </>
  );
}
