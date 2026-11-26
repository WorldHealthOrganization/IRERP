import { ProtocolFormParams } from '@/interface/protocol.interface';
import { Stack, Text } from '@mantine/core';
import CommentListSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/reviewAndApprovalSkeletons.tsx/CommentListSkeleton';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import CommentList from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/CommentList';
import { useParams } from 'react-router-dom';

export function Comments() {
  const { id } = useParams<ProtocolFormParams>();
  const [comments, { isLoading }] = useProtocolComments(id as ID);

  return (
    <Stack my="md">
      <Stack gap={0}>
        <Text fz="body_m" fw={600}>
          Comments
        </Text>
        <Text fz="caption_l" c="dimmed">
          Provide any additional comments or explanations about the changes
          you've made to address the reviewer feedback.
        </Text>
      </Stack>

      {isLoading ? <CommentListSkeleton /> : <CommentList data={comments} />}
    </Stack>
  );
}
