import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Divider } from '@mantine/core';
import useOverallComment from '@pages/auth/protocolReview/hooks/useOverallComment';
import { useParams } from 'react-router-dom';
import OverallComment from '../../components/OverallComment';

export default function ReviewerOverallComment({
  createrId,
  title,
  showDivider = false,
}: {
  createrId: ID;
  title?: string;
  showDivider?: boolean;
}) {
  const { id } = useParams<ProtocolReviewParams>();
  const [overallComments] = useOverallComment(createrId, {
    protocolId: id as ID,
  });

  if (overallComments.length === 0) {
    return;
  }

  return (
    <>
      {showDivider && <Divider variant="dashed" />}
      <OverallComment data={overallComments[0]} title={title} />
    </>
  );
}
