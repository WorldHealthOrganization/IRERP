import { IRecipientOption } from '@/interface/conversation.interface';
import {
  Alert,
  Center,
  Divider,
  Group,
  Loader,
  ScrollArea,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { IconInfoCircleFilled, IconLock } from '@tabler/icons-react';
import { toastApiError } from '@utils/api.utils';
import dayjs from 'dayjs';
import { Fragment, ReactNode, useEffect, useRef, useState } from 'react';
import {
  markConversationRead,
  useConversation,
  useMessages,
  usePostMessage,
} from '../hooks/useConversations';
import ManageParticipants from './ManageParticipants';
import MessageComposer from './MessageComposer';
import MessageItem from './MessageItem';

interface ConversationPanelProps {
  conversationId: ID;
  /** Recipient keys the member secretary may add (protocol threads) */
  recipientOptions?: IRecipientOption[];
  /** Extra controls in the header (e.g. payment actions) */
  headerActions?: ReactNode;
  height?: number | string;
  hideTitle?: boolean;
}

function dayLabel(date: string) {
  const day = dayjs(date);
  if (day.isSame(dayjs(), 'day')) return 'Today';
  if (day.isSame(dayjs().subtract(1, 'day'), 'day')) return 'Yesterday';
  return day.format('DD MMM YYYY');
}

/** A thread: who is in it (by role), the messages and a reply box. */
export default function ConversationPanel({
  conversationId,
  recipientOptions = [],
  headerActions,
  height = 420,
  hideTitle = false,
}: ConversationPanelProps) {
  const conversation = useConversation(conversationId);
  const messages = useMessages(conversationId);
  const postMessage = usePostMessage(conversationId);
  const viewport = useRef<HTMLDivElement>(null);

  const thread = conversation.data;
  const items = messages.data?.results ?? [];
  const lastId = items[items.length - 1]?.id;

  // Messages that were unread when the conversation was opened stay highlighted
  const [newIds, setNewIds] = useState<Set<ID> | null>(null);
  useEffect(() => {
    if (newIds || !thread || !messages.data) return;
    const fromOthers = items.filter((item) => !item.is_mine);
    const unread = thread.unread_count
      ? fromOthers.slice(-thread.unread_count)
      : [];
    setNewIds(new Set(unread.map((item) => item.id)));
  }, [thread, messages.data, newIds]);
  const firstNewId = items.find((item) => newIds?.has(item.id))?.id;

  // Mark read and jump to the newest message whenever one arrives
  // (after the unread messages above are known, so the highlight isn't lost)
  useEffect(() => {
    if (!lastId || !newIds) return;
    markConversationRead(conversationId);
    viewport.current?.scrollTo({ top: viewport.current.scrollHeight });
  }, [conversationId, lastId, newIds]);

  if (conversation.isLoading || messages.isLoading) {
    return (
      <Center h={200}>
        <Loader size="sm" />
      </Center>
    );
  }
  if (!thread) {
    return (
      <Center h={200}>
        <Text fz="caption_l" c="dimmed">
          This conversation is not available.
        </Text>
      </Center>
    );
  }

  const isProtocolThread = thread.kind === 'protocol';
  // Same style as the disclaimers in profile creation (e.g. bank details)
  const disclaimer = (
    <Alert
      color="blue"
      p={6}
      radius="md"
      icon={<IconInfoCircleFilled size={14} />}
      styles={{ icon: { marginRight: 6 } }}
      data-testid="conversation-disclaimer"
    >
      <Text fz="caption_m">
        Your name is hidden in this conversation. Others see your role, not your
        name.
      </Text>
    </Alert>
  );

  return (
    <Stack gap="sm" data-testid={`conversation-${thread.id}`}>
      <Stack gap={6}>
        {!hideTitle && (
          <Title order={6} c="black" lineClamp={1}>
            {thread.subject}
          </Title>
        )}
        <Text fz="caption_m" c="dimmed" data-testid="conversation-members">
          With: {thread.members.map((member) => member.label).join(', ')}
        </Text>
        {(thread.can_manage || headerActions) && (
          <Group gap="xs">
            {thread.can_manage && (
              <ManageParticipants
                conversation={thread}
                recipientOptions={recipientOptions}
              />
            )}
            {headerActions}
          </Group>
        )}
      </Stack>
      <Divider />

      <ScrollArea h={height} viewportRef={viewport} type="auto">
        <Stack gap="sm" pr="sm" py="xs">
          {!items.length && (
            <>
              {disclaimer}
              <Text fz="caption_l" c="dimmed" ta="center" py="xl">
                No messages yet. Start the conversation below.
              </Text>
            </>
          )}
          {items.map((message, index) => {
            const previous = items[index - 1];
            const newDay =
              !previous ||
              !dayjs(previous.created_at).isSame(message.created_at, 'day');
            // Mark only when the protocol's status changed between messages
            const statusChanged =
              isProtocolThread &&
              !!previous?.status_at_send &&
              !!message.status_at_send &&
              previous.status_at_send !== message.status_at_send;
            return (
              <Fragment key={message.id}>
                {newDay && (
                  <Divider
                    label={dayLabel(message.created_at)}
                    labelPosition="center"
                  />
                )}
                {index === 0 && disclaimer}
                {message.id === firstNewId && (
                  <Divider
                    color="blue.4"
                    label={
                      <Text fz="caption_m" fw={600} c="blue.7">
                        New messages
                      </Text>
                    }
                    labelPosition="center"
                    data-testid="new-messages-divider"
                  />
                )}
                {statusChanged && (
                  <Text fz="caption_m" c="dimmed" ta="center">
                    Protocol is now {message.status_at_send_display}
                  </Text>
                )}
                <MessageItem
                  message={message}
                  conversationId={thread.id}
                  isNew={!!newIds?.has(message.id)}
                />
              </Fragment>
            );
          })}
        </Stack>
      </ScrollArea>

      {thread.can_write ? (
        <MessageComposer
          loading={postMessage.isPending}
          placeholder="Write a reply…"
          submitLabel="Send"
          minHeight="4rem"
          onSend={(value, reset) =>
            postMessage.mutate(value, {
              onSuccess: reset,
              onError: toastApiError,
            })
          }
        />
      ) : (
        <Alert
          color="gray"
          variant="light"
          icon={<IconLock size={16} />}
          data-testid="conversation-read-only"
        >
          <Text fz="caption_l">
            {isProtocolThread
              ? 'This protocol is closed, so the conversation is read-only.'
              : 'You can read this conversation but not reply.'}
          </Text>
        </Alert>
      )}
    </Stack>
  );
}
