import { Comment } from '@/interface/comment.interface';
import CommentActions from '@components/comment/commentActions';
import useTranslation from '@hooks/useTranslation';
import { Badge, Checkbox, Group, Paper, rem, Stack, Text } from '@mantine/core';
import { IconFlag } from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { REVIEWER_COMMENTS_PREFIX } from '../constants';
import { ICommentAuthor } from '../types';

interface IReadableCommentCardProps {
  comment: Comment;
  authorOf: (comment: Comment) => ICommentAuthor;
  showActions?: boolean;
  selection?: { selected: boolean; onToggle: () => void };
}

const commentDate = (comment: Comment) =>
  formatDate(comment.submission_date || comment.created_at);

function AuthorLine({
  comment,
  author,
}: {
  comment: Comment;
  author: ICommentAuthor;
}) {
  return (
    <Text fz="caption_l" c="dimmed">
      <Text span fz="caption_l" fw={500} c="dark.7">
        {author.label}
      </Text>
      {author.role && ` · ${author.role}`}
      {` · ${commentDate(comment)}`}
    </Text>
  );
}

export default function ReadableCommentCard({
  comment,
  authorOf,
  showActions = false,
  selection,
}: IReadableCommentCardProps) {
  const { t } = useTranslation();
  const author = authorOf(comment);
  const isForResearcher =
    !comment.is_resolved &&
    comment.visible_to_submitter &&
    comment.is_actionable;
  const tag = comment.is_resolved
    ? { key: 'resolved', color: 'green' }
    : !comment.visible_to_submitter
      ? { key: 'internal', color: 'gray' }
      : comment.is_actionable
        ? { key: 'toSend', color: 'orange' }
        : undefined;

  return (
    <Paper
      radius="md"
      p={{ base: 'sm', sm: 'md' }}
      withBorder
      data-testid="readable-comment"
      opacity={comment.is_resolved ? 0.75 : 1}
      bg={isForResearcher ? 'orange.0' : undefined}
      data-for-researcher={isForResearcher}
      style={{
        borderColor: isForResearcher
          ? 'var(--mantine-color-orange-3)'
          : undefined,
        borderLeft: `${rem(4)} solid var(--mantine-color-${author.color}-5)`,
      }}
    >
      <Stack gap={rem(6)}>
        <Group justify="space-between" align="center" gap="xs">
          <Group gap="xs" wrap="nowrap" style={{ minWidth: 0 }}>
            {selection && (
              <Checkbox
                size="xs"
                aria-label={t(`${REVIEWER_COMMENTS_PREFIX}.select`)}
                checked={selection.selected}
                onChange={selection.onToggle}
              />
            )}
            <AuthorLine comment={comment} author={author} />
          </Group>
          <Group gap="xs">
            {tag && (
              <Badge
                color={tag.color}
                variant={tag.key === 'toSend' ? 'filled' : 'light'}
                leftSection={
                  tag.key === 'toSend' ? <IconFlag size={12} /> : undefined
                }
                tt="none"
                size="sm"
                data-testid={`comment-tag-${tag.key}`}
              >
                {t(`${REVIEWER_COMMENTS_PREFIX}.tags.${tag.key}`)}
              </Badge>
            )}
            {showActions && !comment.is_resolved && (
              <CommentActions
                comment={comment}
                type="review"
                groupedComment
                hideActions={{ edit: true, delete: true }}
              />
            )}
          </Group>
        </Group>

        <Text fz="caption_m" fw={500} c="dimmed" tt="uppercase">
          {normalizeSnakeCase(comment.field_name)}
        </Text>
        <Text
          fz="body_s"
          c="dark.8"
          className="whitespace-pre-wrap break-words"
          data-testid="comment-text"
        >
          {comment.comment_text || '-'}
        </Text>

        {!!comment.replies?.length && (
          <Stack
            gap="xs"
            mt={rem(4)}
            pl={{ base: 'sm', sm: 'md' }}
            style={{ borderLeft: '2px solid var(--mantine-color-gray-3)' }}
          >
            {comment.replies.map((reply) => (
              <Stack key={reply.id} gap={0}>
                <AuthorLine comment={reply} author={authorOf(reply)} />
                <Text
                  fz="caption_l"
                  c="dark.7"
                  className="whitespace-pre-wrap break-words"
                >
                  {reply.comment_text || '-'}
                </Text>
              </Stack>
            ))}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
