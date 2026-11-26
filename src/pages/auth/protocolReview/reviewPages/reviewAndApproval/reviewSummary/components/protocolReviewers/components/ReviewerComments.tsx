import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { rem, Stack, Text } from '@mantine/core';
import CommentListSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/reviewAndApprovalSkeletons.tsx/CommentListSkeleton';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { isEmptyArray } from '@utils/array.utils';
import { useParams } from 'react-router-dom';
import CommentList from '../../../../components/CommentList';

export default function ReviewerComments({ createrId }: { createrId: ID }) {
  const { id } = useParams<ProtocolReviewParams>();
  const filters = `created_by=${createrId}`;
  const [comments, { isLoading }] = useProtocolComments(id as ID, {
    filters,
  });

  if (isEmptyArray(comments)) return;
  return (
    <Stack gap={rem(8)}>
      <Text fz="body_s" fw={500}>
        List of Comments
      </Text>
      {isLoading ? <CommentListSkeleton /> : <CommentList data={comments} />}
    </Stack>
  );
}
