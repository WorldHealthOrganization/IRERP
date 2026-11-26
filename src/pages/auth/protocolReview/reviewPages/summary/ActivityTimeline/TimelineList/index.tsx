import { IListReponse } from '@/interface/api.interface';
import {
  IProtocolActivityTimeline,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useFetch from '@hooks/useFetch';
import { ScrollAreaAutosize, Timeline } from '@mantine/core';
import { useParams } from 'react-router-dom';
import ProtocolSystemValidationTimeline from './components/ProtocolSystemValidationTimeline';
import ProtocolTimelineItem from './components/TimelineItem';

export default function ProtocolTimelineList() {
  const { id } = useParams<ProtocolReviewParams>();
  const activityTimelineQueryData = useFetch<
    'get',
    IListReponse<IProtocolActivityTimeline>
  >(`/protocols/about/${id}/timeline/`, 'get', {
    enabled: !!id,
  });
  const _activityTimelineData =
    activityTimelineQueryData?.data?.data?.results || [];

  return (
    <>
      <ScrollAreaAutosize
        p={0}
        type="scroll"
        mah="80dvh"
        scrollbars="y"
        offsetScrollbars="y"
      >
        <Timeline color="gray.4" bulletSize={20} lineWidth={1}>
          <ProtocolSystemValidationTimeline />
          {_activityTimelineData?.map((timeline, i) => (
            <ProtocolTimelineItem data={timeline} key={i} />
          ))}
        </Timeline>
      </ScrollAreaAutosize>
    </>
  );
}
