import { Comment } from '@/interface/comment.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useCommentActionsMutation from '@hooks/comments/useCommentActionsMutation';
import { commentsFlaggedQueryOptions } from '@hooks/comments/useCommentFlagged';
import useCommentResolveMutation from '@hooks/comments/useCommentResolveMutation';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import { ActionIcon, Button, Group, Tooltip } from '@mantine/core';
import { IconCheck, IconEyeOff, IconFlag } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';

interface CommentActionsProps {
  commentId: ID;
  flagged: boolean;
  isResolved: boolean;
  visibleToSubmitter: boolean;
  commenterRole: Comment['comment_by'];
  thread: ID;
  enhancedResolveButton?: boolean;
}

export default function CommentToggleActions(props: CommentActionsProps) {
  const { id } = useParams<ProtocolReviewParams>();
  const { t } = useTranslation();

  const config = {
    resolve: {
      label: 'Resolve this comment',
      icon: <IconCheck size={14} />,
      bg: 'green.0',
      c: 'green.9',
    },
    keepInternal: {
      label: 'Keep internal (not sent to the researcher)',
      icon: <IconEyeOff size={14} />,
      bg: 'gray.0',
      c: 'gray.9',
    },
    flagActionable: {
      label: 'Flag this comment as actionable',
      icon: <IconFlag size={14} />,
      bg: 'blue.0',
      c: 'blue.9',
    },
  };

  // Replies follow their parent comment, so only top-level comments can be toggled.
  const canToggle = !props.thread;
  const isInternal = !props.flagged && !props.visibleToSubmitter;
  const showFlag = props.visibleToSubmitter && !props.thread;

  const commentMutation = useCommentActionsMutation({
    id: props.commentId,
  });

  const resolveMutation = useCommentResolveMutation({
    commentId: props.commentId,
  });

  const setInternal = (internal: boolean) => {
    commentMutation.mutate(
      { internal },
      {
        onSuccess: () => {
          queryClient.invalidateQueries(commentsFlaggedQueryOptions(id as ID));
        },
      },
    );
  };

  const resolveComment = () => {
    resolveMutation.mutate();
  };

  if (props.isResolved) {
    return null;
  }

  return (
    <Group gap="xs">
      {canToggle && isInternal && (
        <Button
          size="xs"
          radius="lg"
          bg={config.flagActionable.bg}
          c={config.flagActionable.c}
          leftSection={config.flagActionable.icon}
          onClick={() => setInternal(false)}
          disabled={commentMutation.isPending}
          loading={commentMutation.isPending}
        >
          {config.flagActionable.label}
        </Button>
      )}
      {canToggle && !isInternal && (
        <Tooltip label={config.keepInternal.label}>
          <ActionIcon
            variant="light"
            size="sm"
            c={config.keepInternal.c}
            bg={config.keepInternal.bg}
            onClick={() => setInternal(true)}
            loading={commentMutation.isPending}
          >
            {config.keepInternal.icon}
          </ActionIcon>
        </Tooltip>
      )}
      {showFlag &&
        props.flagged &&
        (props.enhancedResolveButton ? (
          <Button
            size="xs"
            radius="lg"
            bg="green.0"
            c="green.9"
            leftSection={config.resolve.icon}
            onClick={resolveComment}
            disabled={resolveMutation.isPending}
            loading={resolveMutation.isPending}
          >
            {t('protocolReview.tabs.review.comments.resolveComment')}
          </Button>
        ) : (
          <Tooltip label={config.resolve.label}>
            <ActionIcon
              variant="light"
              size="sm"
              c={config.resolve.c}
              bg={config.resolve.bg}
              onClick={resolveComment}
              loading={resolveMutation.isPending}
            >
              {config.resolve.icon}
            </ActionIcon>
          </Tooltip>
        ))}
    </Group>
  );
}
