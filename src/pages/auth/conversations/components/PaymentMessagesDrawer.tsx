import {
  Anchor,
  Button,
  Center,
  Drawer,
  Group,
  Loader,
  Select,
  Stack,
  Text,
} from '@mantine/core';
import { IconArrowLeft, IconPencilPlus } from '@tabler/icons-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  useConversationList,
  usePaymentThread,
} from '../hooks/useConversations';
import ConversationPanel from './ConversationPanel';
import MessageButton from './MessageButton';
import ThreadList from './ThreadList';

/** `?messages=list|new|<thread id>` opens the drawer on that view */
const PARAM = 'messages';

interface PaymentMessagesDrawerProps {
  /** IRCs the reviewer has reviewed for (to write to their account team) */
  ircs: { id: ID; name: string }[];
}

/** Reviewer: conversations with the IRCs' account teams about payments. */
export default function PaymentMessagesDrawer({
  ircs,
}: PaymentMessagesDrawerProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get(PARAM);
  const [newIrc, setNewIrc] = useState<string | null>(null);

  const threads = useConversationList({ kind: 'reviewer_payment' });
  const started = usePaymentThread(newIrc, null, view === 'new' && !!newIrc);
  const list = threads.data?.results ?? [];
  const unread = list.reduce((sum, thread) => sum + thread.unread_count, 0);

  const show = (value: string | null) =>
    setSearchParams(
      (params) => {
        if (value) params.set(PARAM, value);
        else params.delete(PARAM);
        return params;
      },
      { replace: true },
    );

  const threadId =
    view && /^\d+$/.test(view)
      ? view
      : view === 'new' && started.data
        ? String(started.data.id)
        : null;
  const isListView = !threadId && view !== 'new';

  return (
    <>
      <MessageButton unread={unread} onClick={() => show('list')} />
      <Drawer
        opened={!!view}
        onClose={() => {
          setNewIrc(null);
          show(null);
        }}
        position="right"
        size="lg"
        title={<Text fw={500}>Messages – Review payments</Text>}
      >
        <Stack gap="md" data-testid="payment-messages-drawer">
          <Group justify="space-between">
            {isListView ? (
              <Text fz="caption_l" c="dimmed">
                Conversations with the IRCs&apos; account teams
              </Text>
            ) : (
              <Anchor
                component="button"
                fz="caption_l"
                onClick={() => {
                  setNewIrc(null);
                  show('list');
                }}
              >
                <Group gap={4}>
                  <IconArrowLeft size={14} />
                  All conversations
                </Group>
              </Anchor>
            )}
            {isListView && !!ircs.length && (
              <Button
                size="xs"
                radius="md"
                leftSection={<IconPencilPlus size={14} />}
                onClick={() => show('new')}
                data-testid="new-payment-message"
              >
                New message
              </Button>
            )}
          </Group>

          {view === 'new' && !threadId && (
            <Select
              label="Account team of"
              placeholder="Select IRC"
              withAsterisk
              data={ircs.map((irc) => ({
                value: String(irc.id),
                label: irc.name,
              }))}
              value={newIrc}
              onChange={setNewIrc}
            />
          )}

          {threadId && (
            <ConversationPanel
              key={threadId}
              conversationId={threadId}
              height="calc(100vh - 340px)"
            />
          )}

          {isListView &&
            (threads.isLoading ? (
              <Center h={120}>
                <Loader size="sm" />
              </Center>
            ) : (
              <ThreadList
                threads={list}
                showContext
                onSelect={(thread) => show(String(thread.id))}
                empty="No conversations yet."
              />
            ))}
        </Stack>
      </Drawer>
    </>
  );
}
