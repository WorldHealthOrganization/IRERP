import { IConversation } from '@/interface/conversation.interface';
import {
  ActionIcon,
  Badge,
  Card,
  Flex,
  Group,
  Stack,
  Text,
} from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { ReactNode } from 'react';

const KIND_LABELS: Record<IConversation['kind'], string> = {
  protocol: 'Protocol',
  protocol_fee: 'Protocol fee',
  reviewer_payment: 'Review payments',
};

function when(date?: string | null) {
  if (!date) return '';
  const day = dayjs(date);
  return day.isSame(dayjs(), 'day')
    ? day.format('hh:mm A')
    : day.format(import.meta.env.VITE_DATE_FORMAT || 'DD MMM YYYY');
}

interface ThreadListProps {
  threads: IConversation[];
  onSelect: (thread: IConversation) => void;
  /** Show the IRC / reviewer on each card (payment conversations) */
  showContext?: boolean;
  empty?: ReactNode;
}

/**
 * Conversations as cards, in the style of the protocol comment cards.
 * Conversations with new messages are highlighted.
 */
export default function ThreadList({
  threads,
  onSelect,
  showContext = false,
  empty,
}: ThreadListProps) {
  if (!threads.length) {
    return (
      <Text fz="caption_l" c="dimmed" ta="center" py="xl">
        {empty ?? 'No conversations yet.'}
      </Text>
    );
  }

  return (
    <Stack gap="xs" data-testid="thread-list">
      {threads.map((thread) => {
        const unread = thread.unread_count > 0;
        return (
          <Card
            key={thread.id}
            withBorder
            radius="md"
            shadow="xs"
            p="xs"
            bg={unread ? 'blue.0' : undefined}
            style={{
              cursor: 'pointer',
              ...(unread
                ? {
                    borderColor: 'var(--mantine-color-blue-3)',
                    borderLeft: '3px solid var(--mantine-color-blue-6)',
                  }
                : {}),
            }}
            onClick={() => onSelect(thread)}
            data-testid={`thread-${thread.id}`}
            data-unread={unread || undefined}
          >
            <Flex justify="space-between" align="center" gap="xs">
              <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
                <Group gap={6} wrap="nowrap">
                  <Text
                    fz="caption_l"
                    fw={unread ? 700 : 500}
                    c={unread ? 'black' : undefined}
                    truncate
                  >
                    {thread.subject || KIND_LABELS[thread.kind]}
                  </Text>
                  {unread && (
                    <Badge size="xs" variant="light" c="blue.9" bg="blue.1">
                      {thread.unread_count} new
                    </Badge>
                  )}
                </Group>
                {showContext && (
                  <Text fz="caption_m" c="blue.7" truncate>
                    {[thread.irc_name, thread.reviewer_name]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                )}
                {thread.last_message && (
                  <Text
                    fz="caption_m"
                    c={unread ? 'gray.8' : 'dimmed'}
                    lineClamp={1}
                  >
                    {thread.last_message.sender_label}:{' '}
                    {thread.last_message.snippet || 'Attachment'}
                  </Text>
                )}
              </Stack>
              <Group gap={4} wrap="nowrap" style={{ flexShrink: 0 }}>
                <Text
                  fz="caption_m"
                  c={unread ? 'blue.7' : 'dimmed'}
                  fw={unread ? 600 : 400}
                >
                  {when(thread.last_message_at)}
                </Text>
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  radius="lg"
                  aria-label="Open conversation"
                >
                  <IconChevronRight size={16} />
                </ActionIcon>
              </Group>
            </Flex>
          </Card>
        );
      })}
    </Stack>
  );
}
