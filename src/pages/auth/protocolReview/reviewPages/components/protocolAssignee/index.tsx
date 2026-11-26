import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReView from '@/queries/protocolQuery';
import { Text } from '@mantine/core';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import AssigneeCard from './components/AssigneeCard';

export default function ProtocolAssignee({
  designType = 'text',
}: {
  designType?: 'card' | 'text';
}) {
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReView({
    protocolId: id as ID,
  });
  if (!protocolData?.review_and_approval?.has_assigned_ms) return;

  return (
    <>
      {designType === 'card' ? (
        <AssigneeCard data={protocolData} />
      ) : (
        <Text
          fz="body_s"
          fw={500}
          c="blue.7"
          ta="center"
        >{`This protocol is assigned to the Lead Secretary(${protocolData?.review_and_approval?.assigned_ms_fullname || '-'}) for screening on following date ${dayjs(new Date(protocolData?.review_and_approval?.ms_assigned_date)).format(dateFormat) || '-'}.`}</Text>
      )}
    </>
  );
}
