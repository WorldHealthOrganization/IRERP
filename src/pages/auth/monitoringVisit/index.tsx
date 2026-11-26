import { Container, Paper } from '@mantine/core';
import { useParams } from 'react-router-dom';
import NoScheduledProtocols from '../meetings/components/noScheduledProtocols';
import ScheduleTopBar from '../meetings/components/scheduleTopBar';
import useProtocols from '../meetings/hooks/useProtocols';
import { CompletedMonitoringTable } from './monitoringTable';

export type ScheduleType = 'monitoring' | 'meeting';

export default function MonitoringVisit() {
  const { ircId } = useParams<{ ircId: string }>();
  const meetingsData = useProtocols('visit', ircId as string);

  return (
    <Container size="xxxl" w="100%" p={0}>
      <ScheduleTopBar
        meetingsData={meetingsData}
        ircId={ircId as string}
        title="Monitoring Visit Management"
        desc="Schedule Monitoring Visit for proper inspection of ongoing protocols."
        buttonText="Schedule Monitoring Visit"
        scheduleUrl={`/auth/monitoring/${ircId}/schedule`}
        disabledMessage="Monitoring Visit is already scheduled, please (cancel/complete) to schedule again."
      />
      <Paper bg="white" my="md" p="md" radius="xl">
        {Array.isArray(meetingsData?.data?.data?.data?.results) &&
        meetingsData?.data?.data?.data?.results.length === 0 ? (
          <NoScheduledProtocols
            ircId={ircId as string}
            title="No scheduled monitoring visits"
            desc="We will notify you when monitoring is scheduled."
            buttonText="Schedule Monitoring Visit"
            url={`/auth/monitoring/${ircId}/schedule`}
          />
        ) : (
          <CompletedMonitoringTable />
        )}
      </Paper>
    </Container>
  );
}
