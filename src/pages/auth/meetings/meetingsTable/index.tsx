import List from '@components/List';
import NoData from '@components/Table/NoData';
import { Text, Title } from '@mantine/core';
import { useParams } from 'react-router-dom';
import { MeetingDetailsResponse } from '../meeting.interface';
import useMeetingsTableColumns from './components/meetingsTableColumns';
import MeetingsTableFilter from './components/meetingsTableFilter';

const TOGGLEABLE_COLUMNS = [
  'meeting_number',
  'meeting_date',
  'location',
  'created_by.fullname',
  'status',
];

export function MeetingsTable() {
  const columns = useMeetingsTableColumns();
  const { ircId } = useParams<{ ircId: string }>();

  return (
    <>
      <div>
        <Title order={6} fz="body_m" fw={500}>
          All Meetings
        </Title>
        <Text c="dimmed" fz="caption_l">
          Historical record of full board review meetings
        </Text>
      </div>

      <List<MeetingDetailsResponse>
        noData={
          <NoData
            notFoundMessage="No meetings found"
            subDesc="Schedule a full board review meeting, or clear the filters to view past meetings."
          />
        }
        headerControls={<MeetingsTableFilter />}
        url={`protocols/meetings/`}
        columns={columns}
        filterOptions={{ defaultQuery: { irc: ircId, type: 'meeting' } }}
        columnSelector={{
          label: 'Columns',
          pick: TOGGLEABLE_COLUMNS,
          defaultColumns: ['meeting_number', 'status'],
        }}
        containerProps={{ p: 0 }}
      />
    </>
  );
}
