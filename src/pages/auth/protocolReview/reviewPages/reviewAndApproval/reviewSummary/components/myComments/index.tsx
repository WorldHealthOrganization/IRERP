import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import Translation from '@components/Translation';
import { Group, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import CommentListSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/reviewAndApprovalSkeletons.tsx/CommentListSkeleton';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import CommentList from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/CommentList';
import { IconMessageCircle } from '@tabler/icons-react';
import { isEmptyArray } from '@utils/array.utils';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

export default function MyComments() {
  const { id } = useParams<ProtocolReviewParams>();
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const filters = `created_by=${userId}`;
  const [comments, { isLoading }] = useProtocolComments(id as ID, {
    filters,
  });

  if (isEmptyArray(comments)) return;
  return (
    <Stack my={rem(16)} gap={rem(8)}>
      <Group gap={rem(8)}>
        <ThemeIcon variant="transparent" color="blue.7" size="sm">
          <IconMessageCircle size={18} />
        </ThemeIcon>
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.myComments.title" />
        </Text>
      </Group>
      {isLoading ? <CommentListSkeleton /> : <CommentList data={comments} />}
    </Stack>
  );
}
