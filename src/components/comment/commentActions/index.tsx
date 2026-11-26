import ReplyIcon from '@/assets/components/ReplyIcon';
import { PROTOCOL_STAGES, ROLES } from '@/constants/protocols';
import { type Comment as CommentType } from '@/interface/comment.interface';
import { useCommentContext } from '@components/ViewComponents/contexts/commentContext';
import useTranslation from '@hooks/useTranslation';
import { ActionIcon, Button, Group, Tooltip, rem } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconPencil, IconTrash } from '@tabler/icons-react';
import CommentToggleActions from './CommentToggleActions';

interface CommentActionsProps {
  comment: CommentType;
  type: 'form' | 'review';
  groupedComment?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  enhancedResolveButton?: boolean;
  hideActions?: {
    edit?: boolean;
    delete?: boolean;
    flag?: boolean;
    reply?: boolean;
  };
}

export default function CommentActions({
  comment,
  type,
  groupedComment = false,
  onEdit,
  onDelete,
  enhancedResolveButton,
  hideActions,
}: CommentActionsProps) {
  const { t } = useTranslation();
  const {
    currentRole: role,
    isPureSecretaryRole,
    protocol,
  } = useProtocolReviewUtils({});
  const canComment = !!protocol?.permissions?.can_comment;
  // Flagged comments can't be resolved or kept internal while the protocol is
  // with the researcher
  const isPendingResubmission =
    protocol?.summary?.stage === PROTOCOL_STAGES.PENDING_RESUBMISSION;
  const { toggleReplyBox: toggle } = useCommentContext();
  const isSubmitter = role === ROLES.SUBMITTER;
  const canReply =
    canComment &&
    !comment?.is_resolved &&
    (isPureSecretaryRole ||
      [ROLES.ASSISTANT_SECRETARY, ROLES.SUBMITTER].includes(role)) &&
    (isSubmitter ? type === 'form' : true) &&
    !comment?.thread &&
    !groupedComment;

  if (comment.is_resolved) {
    return null;
  }

  return (
    <Group gap="xs">
      {comment.can_edit && !hideActions?.edit && !hideActions?.delete && (
        <Group gap={4}>
          {!hideActions?.edit && (
            <Tooltip
              label={t('protocolReview.tabs.review.comments.editComment')}
            >
              <ActionIcon
                variant="subtle"
                c="gray.9"
                bg="gray.0"
                size="sm"
                onClick={onEdit}
              >
                <IconPencil size={rem(14)} />
              </ActionIcon>
            </Tooltip>
          )}
          {!hideActions?.delete && (
            <Tooltip
              label={t('protocolReview.tabs.review.comments.deleteComment')}
            >
              <ActionIcon
                variant="subtle"
                c="red.9"
                bg="red.0"
                size="sm"
                onClick={onDelete}
              >
                <IconTrash size={rem(14)} />
              </ActionIcon>
            </Tooltip>
          )}
        </Group>
      )}

      {canComment &&
        !isPendingResubmission &&
        (isPureSecretaryRole || role === ROLES.ASSISTANT_SECRETARY) &&
        comment.comment_by !== 'submitter' && (
          <CommentToggleActions
            commentId={comment.id}
            flagged={comment.is_actionable}
            isResolved={comment.is_resolved}
            visibleToSubmitter={comment.visible_to_submitter}
            commenterRole={comment.comment_by}
            thread={comment.thread as ID}
            enhancedResolveButton={enhancedResolveButton}
          />
        )}

      {canReply && !hideActions?.reply && (
        <Button
          variant="outline"
          bg="white"
          size="xs"
          radius="xl"
          color="gray.3"
          c="gray.9"
          leftSection={<ReplyIcon height={rem(16)} />}
          onClick={() => toggle(comment.id)}
        >
          Reply
        </Button>
      )}
    </Group>
  );
}
