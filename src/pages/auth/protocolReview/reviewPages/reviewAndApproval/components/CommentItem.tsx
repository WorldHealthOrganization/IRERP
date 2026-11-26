import { Comment } from '@/interface/comment.interface';
import CommentActions from '@components/comment/commentActions';
import {
  ActionIcon,
  Avatar,
  Badge,
  BadgeProps,
  Center,
  Checkbox,
  Collapse,
  Group,
  Paper,
  PaperProps,
  rem,
  Stack,
  Text,
  TextProps,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconChevronDown } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';
import useReviewSummary from '../reviewSummary/hooks/useReviewSummary';
import type { CommentSelection } from './CommentList';

interface CommentProps {
  data: Comment;
  styleProps?: {
    containerProps?: PaperProps;
    titleProps?: TextProps;
    dateBadgeProps?: BadgeProps;
    commentProps?: TextProps;
  };
  actions?: React.ReactNode;
  enhancedResolveButton?: boolean;
  // Shows a checkbox so several comments can be updated together
  selection?: CommentSelection;
}

export default function CommentItem({
  data,
  styleProps,
  actions,
  enhancedResolveButton,
  selection,
}: CommentProps) {
  const { protocol, isSecretaryRole } = useReviewSummary();
  const getCommentDate = (comment: Comment) => {
    const dateFormat = import.meta.env.VITE_DATE_FORMAT;
    if (comment.submission_date) {
      return dayjs(new Date(comment?.submission_date)).format(dateFormat);
    } else {
      return dayjs(new Date(comment?.created_at)).format(dateFormat);
    }
  };

  return (
    <Paper
      bg="white"
      shadow="none"
      radius="lg"
      p={rem(16)}
      opacity={data.is_resolved ? 0.7 : 1}
      {...styleProps?.containerProps}
    >
      <Stack gap="sm">
        <Group justify="space-between" align="center">
          <Group gap="sm" align="center">
            {selection && !data.is_resolved && (
              <Checkbox
                size="xs"
                aria-label="Select comment"
                checked={selection.selectedIds.includes(data.id)}
                onChange={() => selection.onToggle(data.id)}
              />
            )}
            <Text fz="caption_l" fw={500} {...styleProps?.titleProps}>
              {normalizeSnakeCase(data?.field_name as string)}
            </Text>
            <Badge
              variant="light"
              fz="caption_m"
              fw={500}
              c="gray.7"
              tt="none"
              {...styleProps?.dateBadgeProps}
            >
              {getCommentDate(data)}
            </Badge>
            {data.is_resolved && (
              <Badge
                variant="light"
                fz="caption_m"
                fw={500}
                c="green.7"
                tt="none"
              >
                Resolved
              </Badge>
            )}
          </Group>

          <Center>{actions}</Center>
          {isSecretaryRole &&
            protocol.permissions.can_comment &&
            !data.is_resolved && (
              <CommentActions
                comment={data}
                type="review"
                groupedComment={true}
                enhancedResolveButton={enhancedResolveButton}
                hideActions={{
                  edit: true,
                  delete: true,
                }}
              />
            )}
        </Group>

        <Text fz="caption_l" fw={400} c="dimmed" {...styleProps?.commentProps}>
          {data?.comment_text ?? '-'}
        </Text>

        {data?.replies && data.replies.length > 0 && (
          <CollapsibleReplies
            replies={data.replies}
            getCommentDate={getCommentDate}
            isSecretaryRole={isSecretaryRole}
            canComment={protocol.permissions.can_comment}
            isResolved={data.is_resolved}
          />
        )}
      </Stack>
    </Paper>
  );
}

// ─── Collapsible replies section ──────────────────────────────────────────────

type CollapsibleRepliesProps = {
  replies: Comment[];
  getCommentDate: (comment: Comment) => string;
  isSecretaryRole: boolean;
  canComment: boolean;
  isResolved: boolean;
};

function CollapsibleReplies({
  replies,
  getCommentDate,
  isSecretaryRole,
  canComment,
  isResolved,
}: CollapsibleRepliesProps) {
  const [opened, { toggle }] = useDisclosure(true);
  const count = replies.length;

  return (
    <Stack gap={4} mt="xs">
      <Group gap={6}>
        <ActionIcon
          variant="subtle"
          color="gray"
          size="xs"
          radius="xl"
          onClick={toggle}
          style={{
            transition: 'transform 200ms ease',
            transform: opened ? 'rotate(0deg)' : 'rotate(-90deg)',
          }}
        >
          <IconChevronDown size={rem(13)} />
        </ActionIcon>
        <Text
          fz="xs"
          c="dimmed"
          fw={500}
          style={{ cursor: 'pointer', userSelect: 'none' }}
          onClick={toggle}
        >
          {opened ? 'Hide' : 'Show'} {count} {count === 1 ? 'reply' : 'replies'}
        </Text>
      </Group>
      <Collapse in={opened}>
        <Stack
          gap="xs"
          pl="md"
          style={{ borderLeft: '2px solid var(--mantine-color-gray-3)' }}
        >
          {replies.map((reply) => (
            <Paper
              key={reply.id}
              p="sm"
              radius="md"
              bg="gray.0"
              style={{ border: '1px solid var(--mantine-color-gray-2)' }}
            >
              <Stack gap="sm">
                <Group justify="space-between" align="flex-start">
                  <Group gap="sm" align="center">
                    <Avatar
                      src={reply.created_by_image || null}
                      alt={reply.created_by_fullname || reply.comment_by}
                      name={reply.created_by_fullname || reply.comment_by}
                      radius="full"
                      size="md"
                      color="blue"
                    >
                      {reply.created_by_fullname
                        ? reply.created_by_fullname.charAt(0).toUpperCase()
                        : reply.comment_by.charAt(0).toUpperCase()}
                    </Avatar>
                    <Stack gap={0}>
                      <Group gap="xs" align="center">
                        <Text fz="caption_m" fw={600} c="dark.8">
                          {reply.created_by_fullname ||
                            normalizeSnakeCase(reply.comment_by)}
                        </Text>
                        {reply.comment_by && (
                          <Badge
                            variant="light"
                            size="xs"
                            color="blue.9"
                            bg="blue.1"
                            tt="capitalize"
                          >
                            {normalizeSnakeCase(reply.comment_by)}
                          </Badge>
                        )}
                      </Group>
                      <Text fz={10} c="dimmed">
                        {getCommentDate(reply)}
                      </Text>
                    </Stack>
                  </Group>
                  {isSecretaryRole && canComment && !isResolved && (
                    <CommentActions comment={reply} type="review" />
                  )}
                </Group>
                <Text
                  fz="caption_m"
                  c="dark.7"
                  style={{ wordBreak: 'break-word' }}
                >
                  {reply.comment_text}
                </Text>
              </Stack>
            </Paper>
          ))}
        </Stack>
      </Collapse>
    </Stack>
  );
}
