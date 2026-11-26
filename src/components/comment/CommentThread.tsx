// CommentThread.tsx
import { Comment as CommentType } from '@/interface/comment.interface';
import { useCommentContext } from '@components/ViewComponents/contexts/commentContext';
import {
  ActionIcon,
  Box,
  Collapse,
  Group,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconChevronDown } from '@tabler/icons-react';
import { PropsWithChildren } from 'react';
import CommentCard from './CommentCard';
import CommentReply from './commentReply';

type CommentThreadProps = {
  comment: CommentType;
  level: number;
  reference: string;
  type: 'form' | 'review';
};

function ThreadWrapper(props: PropsWithChildren) {
  return (
    <Box
      pl="sm"
      ml="sm"
      style={(theme) => ({
        borderLeft: `2px solid ${theme.colors.gray[1]}`,
      })}
    >
      {props.children}
    </Box>
  );
}

export default function CommentThread({
  comment,
  level = 0,
  reference,
  type,
}: CommentThreadProps) {
  const { replyingToId } = useCommentContext();
  if (level > __COMMENT_NESTING__) return null;

  return (
    <Stack gap={0}>
      <CommentCard comment={comment} level={level} type={type} />

      {/* TODO: COMMENT REPLY FUNCTIONALITY */}
      {level < __COMMENT_NESTING__ &&
        replyingToId === comment.id &&
        !comment.is_resolved && (
          <CommentReply reference={reference} comment={comment} />
        )}
      {comment.replies && comment.replies.length > 0 && (
        <RepliesSection
          replies={comment.replies}
          reference={reference}
          level={level}
          type={type}
        />
      )}
    </Stack>
  );
}

// ─── Replies collapsible section ─────────────────────────────────────────────

type RepliesSectionProps = {
  replies: CommentType[];
  reference: string;
  level: number;
  type: 'form' | 'review';
};

function RepliesSection({
  replies,
  reference,
  level,
  type,
}: RepliesSectionProps) {
  const [opened, { toggle }] = useDisclosure(true);
  const count = replies.length;

  return (
    <Box mt={4}>
      <Group gap={6} mb={4}>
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
        <ThreadWrapper>
          {replies.map((reply) => (
            <CommentThread
              key={reply.id}
              reference={reference}
              comment={reply}
              level={level + 1}
              type={type}
            />
          ))}
        </ThreadWrapper>
      </Collapse>
    </Box>
  );
}
