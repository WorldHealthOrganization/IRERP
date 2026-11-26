import List from '@components/List';
import NoData from '@components/Table/NoData';
import { rem, Stack, Text } from '@mantine/core';
import { MeetingDetailsResponse } from '@pages/auth/meetings/meeting.interface';
import { useParams } from 'react-router-dom';
import monitoringTableColumns from './components/monitoringTableColumns';
import MonitoringTableFilter from './components/monitoringTableFilter';

export function CompletedMonitoringTable() {
  const columns = monitoringTableColumns();
  const { ircId } = useParams<{ ircId: string }>();

  return (
    <>
      <Stack gap={rem(0)}>
        <Text fw={500} fz="body_m">
          All Visits
        </Text>
        <Text c="dimmed" fz="caption_l">
          Record of all monitoring visits
        </Text>
      </Stack>

      <List<MeetingDetailsResponse>
        noData={<NoData notFoundMessage="No Monitoring Visit found.." />}
        listHeader={<MonitoringTableFilter />}
        url={`protocols/meetings/`}
        columns={columns}
        filterOptions={{ defaultQuery: { irc: ircId, type: 'visit' } }}
      />
    </>
  );
}
