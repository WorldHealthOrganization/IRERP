import { Comment } from '@/interface/comment.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import { usePageTotalCommentCount } from '@hooks/comments/usePageTotalCommentCount';
import { AppShell, rem, ScrollArea, Stack } from '@mantine/core';
import { useParams } from 'react-router-dom';
import CommentCard from './CommentCard';
import CommentEmptyState from './CommentEmptyState';
import CommentHeader from './CommentHeader';

interface AsideCommentComponentProps {
  comments: Comment[];
  isOpen: boolean;
  totalCommentCount: number;
  setIsOpen: (isOpen: boolean) => void;
}
export default function AsideCommentComponent({
  comments,
  setIsOpen,
  isOpen,
  totalCommentCount,
}: AsideCommentComponentProps) {
  const { id: protocolId } = useParams<ProtocolReviewParams>();
  const {
    commentsQuery: { isLoading: isCommentLoading },
    hasComments,
  } = usePageTotalCommentCount(protocolId as ID);

  useAuthLayout(
    (draft) => {
      if (draft.aside) {
        draft.aside.width = 320;
      }
      if (draft.navbar && hasComments && !isCommentLoading) {
        draft.navbar.width = 330;
      }
    },
    [isOpen, hasComments, isCommentLoading],
  );

  return (
    <AppShell.Aside
      mt={rem(22)}
      style={{
        borderRadius: rem(10),
        borderLeft: '1px solid var(--mantine-color-gray-1)',
        height: 'calc(100vh - 105px)',
      }}
    >
      <CommentHeader
        count={totalCommentCount}
        onClose={() => setIsOpen(false)}
      />

      <ScrollArea h="100%" px="md" py="sm">
        {comments.length === 0 ? (
          <CommentEmptyState />
        ) : (
          <Stack gap="sm">
            {comments.map((comment) => (
              <CommentCard
                key={comment.id}
                comment={comment}
                protocolId={protocolId as string}
              />
            ))}
          </Stack>
        )}
      </ScrollArea>
    </AppShell.Aside>
  );
}
