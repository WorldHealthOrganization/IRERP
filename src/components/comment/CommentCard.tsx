// CommentCard.tsx
import { type Comment as CommentType } from '@/interface/comment.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import ProfileAvatar from '@components/profile/viewProfile';
import useCommentMutation from '@hooks/comments/useCommentMutation';
import { commentOnFieldQueryOptions } from '@hooks/comments/useFieldComment';
import { commentsFlaggedQueryOptions } from '@hooks/comments/useCommentFlagged';
import { commentsOnPageQueryOptions } from '@hooks/comments/usePageComments';
import { commentsTotalOnPageQueryOptions } from '@hooks/comments/usePageTotalCommentCount';
import { protocolCommentQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  Badge,
  Button,
  Flex,
  Group,
  Paper,
  Spoiler,
  Stack,
  Text,
  Textarea,
  ThemeIcon,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconInfoCircle } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import CommentActions from './commentActions';

type CommentCardProps = {
  comment: CommentType;
  level: number;
  type: 'form' | 'review';
};

export default function CommentCard({
  comment,
  level = 0,
  type,
}: CommentCardProps) {
  const { t } = useTranslation();
  const { isPureSecretaryRole, isAssistantSecretaryRole, isSubmitterRole } =
    useProtocolReviewUtils({});
  const isInternalComment =
    !comment.is_resolved &&
    !comment.is_actionable &&
    !comment.visible_to_submitter;
  const { id } = useParams<ProtocolReviewParams>();
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(comment.comment_text);

  const editMutation = useCommentMutation({ mode: 'patch', id: comment.id });
  const deleteMutation = useCommentMutation({ mode: 'delete', id: comment.id });

  function getStatus(status: CommentType['decision']): {
    color: string;
    status: string | null;
  } {
    switch (status) {
      case 'appropriate':
        return { color: 'green.7', status: normalizeSnakeCase(status) };
      case 'not_appropriate':
        return { color: 'red.7', status: normalizeSnakeCase(status) };
      case 'not_applicable':
        return { color: 'gray', status: normalizeSnakeCase(status) };
      default:
        return { color: '', status: null };
    }
  }

  function handleSave() {
    if (editedText.trim() === comment.comment_text) {
      setIsEditing(false);
      return;
    }
    editMutation.mutate(
      { comment_text: editedText, protocol: id as string } as CommentType,
      {
        onSuccess: () => setIsEditing(false),
      },
    );
  }

  function handleCancel() {
    setEditedText(comment.comment_text);
    setIsEditing(false);
  }

  function handleDelete() {
    modals.openConfirmModal({
      title: (
        <Text size="body_m" fw={500}>
          {t('protocolReview.tabs.review.comments.deleteConfirmTitle')}
        </Text>
      ),
      centered: true,
      children: (
        <Text fz="caption_l" c="gray.7">
          {t('protocolReview.tabs.review.comments.deleteConfirmDesc')}
        </Text>
      ),
      labels: {
        confirm: t('protocolReview.tabs.review.comments.deleteComment'),
        cancel: t('protocolReview.tabs.review.comments.cancel'),
      },
      onConfirm: () =>
        deleteMutation.mutate(
          {
            protocol: id,
          } as CommentType,
          {
            onSuccess() {
              queryClient.invalidateQueries(
                commentsOnPageQueryOptions(
                  String(comment.protocol || id),
                  comment.tab,
                ),
              );
              queryClient.invalidateQueries(
                commentOnFieldQueryOptions(
                  comment.protocol || (id as ID),
                  comment.field_name,
                  comment.tab,
                ),
              );
              queryClient.invalidateQueries(
                commentsTotalOnPageQueryOptions(comment.protocol || (id as ID)),
              );
              queryClient.invalidateQueries(
                commentsFlaggedQueryOptions(String(comment.protocol || id)),
              );
              queryClient.invalidateQueries(
                protocolCommentQueryOptions(comment.protocol || (id as ID)),
              );
            },
          },
        ),
      confirmProps: { color: 'red', size: 'xs' },
      cancelProps: { size: 'xs' },
    });
  }

  return (
    <Paper
      bg={comment.is_resolved ? 'gray.1' : level > 0 ? 'gray.1' : 'transparent'}
      p="xs"
      radius="md"
      mb={level > 0 ? 'xs' : 0}
      opacity={comment.is_resolved ? 0.7 : 1}
    >
      <Flex justify="space-between" align="center" mb="xs">
        <ProfileAvatar
          radius="full"
          userId={''} // Temporary until we have user system
          disabled
          name={comment.created_by_fullname}
          size="sm"
          detailsSlot={
            <Text fz="xs">{normalizeSnakeCase(comment.comment_by)}</Text>
          }
          additionalNameElement={
            <Group>
              <Text fz="xs" c="dimmed">
                {dayjs(comment.submission_date || comment.created_at).format(
                  __ENV__.VITE_DATE_FORMAT,
                )}
              </Text>
              {comment?.decision && (
                <Badge size="sm" color={getStatus(comment.decision).color}>
                  {getStatus(comment.decision).status}
                </Badge>
              )}
              {comment.is_resolved && (
                <Badge size="sm" color="green.7" variant="light">
                  Resolved
                </Badge>
              )}
              {isInternalComment && (
                <Badge size="sm" color="gray.7" variant="light">
                  Internal
                </Badge>
              )}
            </Group>
          }
        />

        <CommentActions
          comment={comment}
          type={type}
          onEdit={() => {
            setEditedText(comment.comment_text);
            setIsEditing(true);
          }}
          onDelete={handleDelete}
        />
      </Flex>
      {comment.comment_by === 'reviewer' &&
        comment.visible_to_submitter &&
        isPureSecretaryRole && (
          <Group align="center" bg="blue.1" p="xs" className="rounded" mb="xs">
            <ThemeIcon size="xs" variant="transparent" c="blue">
              <IconInfoCircle />
            </ThemeIcon>
            <Text fz="xs" c="dimmed" span>
              This comment is visible to submitter
            </Text>
          </Group>
        )}
      {isInternalComment && !isSubmitterRole && (
        <Group align="center" bg="gray.1" p="xs" className="rounded" mb="xs">
          <ThemeIcon size="xs" variant="transparent" c="gray">
            <IconInfoCircle />
          </ThemeIcon>
          <Text fz="xs" c="dimmed" span>
            {t(
              isPureSecretaryRole || isAssistantSecretaryRole
                ? 'comment.status.internalSecretary'
                : 'comment.status.internalMember',
            )}
          </Text>
        </Group>
      )}
      {isEditing ? (
        <Stack gap="xs">
          <Textarea
            value={editedText}
            onChange={(e) => setEditedText(e.currentTarget.value)}
            minRows={3}
            maxRows={6}
            size="xs"
            autosize
          />
          <Flex gap="xs" justify="flex-end">
            <Button
              size="xs"
              variant="outline"
              color="red.7"
              onClick={handleCancel}
              disabled={editMutation.isPending}
            >
              {t('protocolReview.tabs.review.comments.cancel')}
            </Button>
            <Button
              size="xs"
              onClick={handleSave}
              loading={editMutation.isPending}
              disabled={editMutation.isPending}
            >
              {t('protocolReview.tabs.review.comments.save')}
            </Button>
          </Flex>
        </Stack>
      ) : (
        <Spoiler
          maxHeight={40}
          showLabel={t('spoilerComponent.show')}
          hideLabel={t('spoilerComponent.hide')}
          classNames={() => {
            return {
              control: 'text-xs',
            };
          }}
        >
          <Text fz="sm" c="dimmed">
            {comment.comment_text}
          </Text>
        </Spoiler>
      )}
    </Paper>
  );
}
