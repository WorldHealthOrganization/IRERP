import Translation from '@components/Translation';
import { Stack, Text } from '@mantine/core';
import ProtocolTimelineList from './TimelineList';

export default function ProtocolActivityTimeline() {
  return (
    <>
      <Stack>
        <Text
          size="body_m"
          fw={400}
          truncate
          w="100%"
          miw={0}
          lineClamp={4}
          className="text-ellipsis whitespace-normal text-wrap break-words overflow-wrap"
        >
          <Translation tkey="activityTimeline.title" />
        </Text>
        <ProtocolTimelineList />
      </Stack>
    </>
  );
}
