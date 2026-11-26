import { Container, Paper } from '@mantine/core';
import { useParams } from 'react-router-dom';
import { MeetingsTable } from './meetingsTable';
import NoScheduledProtocols from './components/noScheduledProtocols';
import ScheduleTopBar from './components/scheduleTopBar';
import useProtocols from './hooks/useProtocols';

const Meeting = () => {
  const { ircId } = useParams<{ ircId: string }>();
  const meetingsData = useProtocols('meeting', ircId as string);

  return (
    <Container size="xxxl" w="100%" p={0}>
      <ScheduleTopBar
        meetingsData={meetingsData}
        ircId={ircId as string}
        title="Meeting Management"
        desc="Schedule Full Board Review meetings and manage protocols"
        buttonText="Schedule Meeting"
        scheduleUrl={`/auth/meeting/${ircId}/schedule`}
        disabledMessage="A meeting is already being prepared or scheduled. Complete, cancel or discard it to schedule another one."
      />

      <Paper bg="white" my="md" p="md" radius="xl">
        {Array.isArray(meetingsData?.data?.data.data.results) &&
        meetingsData?.data?.data.data.results?.length === 0 ? (
          <NoScheduledProtocols
            ircId={ircId as string}
            title="No scheduled meetings"
            desc="We will notify you when meeting is scheduled."
            buttonText="Schedule Meeting"
            url={`/auth/meeting/${ircId}/schedule`}
          />
        ) : (
          <MeetingsTable />
        )}
      </Paper>
    </Container>
  );
};

export default Meeting;
