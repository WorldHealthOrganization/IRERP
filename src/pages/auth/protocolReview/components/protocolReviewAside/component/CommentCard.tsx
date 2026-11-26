import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_STEPS_TITLE,
} from '@/constants/protocols';
import { Comment } from '@/interface/comment.interface';
import TextEllipsis from '@components/TextEllipsis';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Avatar,
  Badge,
  Box,
  Card,
  Collapse,
  Divider,
  Flex,
  Group,
  Paper,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconChevronDown, IconChevronRight } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { snakeToKebabCase } from '@utils/stringUtils';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

interface Props {
  comment: Comment;
  protocolId: string;
}

export default function CommentCard({ comment, protocolId }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const tab = snakeToKebabCase(comment?.tab);
  const handleClick = () => {
    navigate(`/auth/protocol/review/${protocolId}/${tab}`);
  };
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const hasReplies = comment.replies && comment.replies.length > 0;

  return (
    <Card withBorder radius="md" shadow="xs" p="xs">
      <Flex justify="space-between" align="center">
        <Text fz="caption_l" fw={500} c="orange.7">
          {PROTOCOL_FORM_STEPS_TITLE[comment?.tab as PROTOCOL_FORM_ROUTE_STEPS]
            ? t(
                PROTOCOL_FORM_STEPS_TITLE[
                  comment?.tab as PROTOCOL_FORM_ROUTE_STEPS
                ],
              )
            : normalizeSnakeCase(comment.tab)}
        </Text>
        <ActionIcon
          variant="subtle"
          color="gray"
          radius="lg"
          onClick={handleClick}
        >
          <IconChevronRight size={16} />
        </ActionIcon>
      </Flex>

      <Group align="flex-start" gap="xs" wrap="nowrap">
        <Avatar
          size="md"
          radius="full"
          src={comment?.created_by_image}
          color="blue"
          name={comment?.created_by_fullname ?? '-'}
        />

        <Stack gap="xs">
          <Group align="flex-start" justify="space-between">
            <Stack gap={0}>
              <Text fz="caption_m" c="dimmed" fw={500}>
                {comment?.created_by_fullname ?? '-'}
              </Text>
              {!!comment.comment_by && (
                <Badge
                  variant="light"
                  size="xs"
                  color="blue.9"
                  bg="blue.1"
                  tt="capitalize"
                >
                  {normalizeSnakeCase(comment.comment_by)}
                </Badge>
              )}
            </Stack>
            <Text size="caption_m" c="dimmed">
              {dayjs(comment?.created_at).format(dateFormat)}
            </Text>
          </Group>

          <TextEllipsis
            pointer
            lineClamp={2}
            size="caption_m"
            fw={400}
            c="dimmed"
          >
            {comment?.comment_text ?? '-'}
          </TextEllipsis>
        </Stack>
      </Group>

      {hasReplies && (
        <AsideRepliesSection
          replies={comment.replies!}
          dateFormat={dateFormat}
        />
      )}
    </Card>
  );
}

// ─── Aside replies collapsible section ───────────────────────────────────────

type AsideRepliesSectionProps = {
  replies: Comment[];
  dateFormat: string;
};

function AsideRepliesSection({
  replies,
  dateFormat,
}: AsideRepliesSectionProps) {
  const [opened, { toggle }] = useDisclosure(false);
  const count = replies.length;

  return (
    <Box mt="xs">
      <Divider mb="xs" />
      <Group gap={6} mb={4} style={{ cursor: 'pointer' }} onClick={toggle}>
        <ActionIcon
          variant="subtle"
          color="gray"
          size="xs"
          radius="xl"
          style={{
            transition: 'transform 200ms ease',
            transform: opened ? 'rotate(0deg)' : 'rotate(-90deg)',
          }}
        >
          <IconChevronDown size={rem(13)} />
        </ActionIcon>
        <Text fz="xs" c="dimmed" fw={500} style={{ userSelect: 'none' }}>
          {opened ? 'Hide' : 'Show'} {count} {count === 1 ? 'reply' : 'replies'}
        </Text>
      </Group>

      <Collapse in={opened}>
        <Stack
          gap="xs"
          pl="sm"
          style={{ borderLeft: '2px solid var(--mantine-color-gray-2)' }}
        >
          {replies.map((reply) => (
            <Paper
              key={reply.id}
              p="sm"
              radius="md"
              bg="gray.0"
              style={{ border: '1px solid var(--mantine-color-gray-2)' }}
            >
              <Group align="flex-start" gap="xs" wrap="nowrap">
                <Avatar
                  size="sm"
                  radius="full"
                  src={reply.created_by_image || null}
                  color="blue"
                  name={reply.created_by_fullname ?? reply.comment_by}
                />
                <Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
                  <Group
                    align="flex-start"
                    justify="space-between"
                    wrap="nowrap"
                  >
                    <Stack gap={0}>
                      <Text fz="caption_m" c="dimmed" fw={500}>
                        {reply.created_by_fullname ||
                          normalizeSnakeCase(reply.comment_by)}
                      </Text>
                      {!!reply.comment_by && (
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
                    </Stack>
                    <Text
                      size="caption_m"
                      c="dimmed"
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {dayjs(reply.created_at).format(dateFormat)}
                    </Text>
                  </Group>
                  <TextEllipsis
                    pointer
                    lineClamp={2}
                    size="caption_m"
                    fw={400}
                    c="dimmed"
                  >
                    {reply.comment_text ?? '-'}
                  </TextEllipsis>
                </Stack>
              </Group>
            </Paper>
          ))}
        </Stack>
      </Collapse>
    </Box>
  );
}
