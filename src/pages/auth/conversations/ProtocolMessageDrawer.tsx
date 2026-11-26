import {
  Anchor,
  Button,
  Center,
  Drawer,
  Group,
  Loader,
  Stack,
  Text,
} from '@mantine/core';
import { IconArrowLeft, IconPencilPlus } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import ComposeThreadForm from './components/ComposeThreadForm';
import ConversationPanel from './components/ConversationPanel';
import MessageButton from './components/MessageButton';
import ThreadList from './components/ThreadList';
import {
  useConversationList,
  useFeeThread,
  useProtocolMailbox,
  useUnreadSummary,
} from './hooks/useConversations';

/** `?messages=list|new|fee|<thread id>` opens the drawer on that view */
const PARAM = 'messages';

/**
 * "Message" button for the protocol page header, on every step. It opens the
 * protocol's conversations; "New message" writes a new one. Messages are also
 * emailed to the recipients.
 */
export default function ProtocolMessageDrawer({
  protocolId,
  showFeeThread = false,
}: {
  protocolId: ID;
  /** Researchers can ask the account team about the protocol fee */
  showFeeThread?: boolean;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get(PARAM);
  const opened = !!view;

  const mailbox = useProtocolMailbox(protocolId);
  const unread =
    useUnreadSummary(!!mailbox.data).data?.protocols?.[String(protocolId)] ?? 0;
  const threads = useConversationList(
    { protocol: String(protocolId) },
    opened && !!mailbox.data,
  );
  const isResearchTeam = mailbox.data?.my_side === 'research_team';
  const feeThread = useFeeThread(
    protocolId,
    opened && view === 'fee' && isResearchTeam,
  );

  const show = (value: string | null) =>
    setSearchParams(
      (params) => {
        if (value) params.set(PARAM, value);
        else params.delete(PARAM);
        return params;
      },
      { replace: true },
    );

  // No mailbox (draft protocol or no access): no button
  if (!mailbox.data) return null;
  const data = mailbox.data;
  const list = threads.data?.results ?? [];
  const threadId =
    view === 'fee'
      ? feeThread.data?.id
      : view && /^\d+$/.test(view)
        ? view
        : null;
  const isListView = !threadId && view !== 'new' && view !== 'fee';

  return (
    <>
      <MessageButton unread={unread} onClick={() => show('list')} />

      <Drawer
        opened={opened}
        onClose={() => show(null)}
        position="right"
        size="lg"
        title={
          <Text fw={500}>
            Messages – {data.protocol.protocol_num || data.protocol.id}
          </Text>
        }
      >
        <Stack gap="md" data-testid="message-drawer">
          <Group justify="space-between">
            {isListView ? (
              <Text fz="caption_l" c="dimmed">
                {data.writable
                  ? `You take part as ${data.my_role}`
                  : 'Read-only, the protocol is closed'}
              </Text>
            ) : (
              <Anchor
                component="button"
                fz="caption_l"
                onClick={() => show('list')}
              >
                <Group gap={4}>
                  <IconArrowLeft size={14} />
                  All conversations
                </Group>
              </Anchor>
            )}
            <Group gap="xs">
              {isListView && showFeeThread && isResearchTeam && (
                <Button
                  size="xs"
                  radius="md"
                  variant="default"
                  onClick={() => show('fee')}
                  data-testid="open-fee-thread"
                >
                  Fee questions
                </Button>
              )}
              {isListView && data.can_start && (
                <Button
                  size="xs"
                  radius="md"
                  leftSection={<IconPencilPlus size={14} />}
                  onClick={() => show('new')}
                  data-testid="new-thread"
                >
                  New message
                </Button>
              )}
            </Group>
          </Group>

          {view === 'new' && data.can_start && (
            <ComposeThreadForm
              protocolId={data.protocol.id}
              recipientOptions={data.recipient_options}
              defaultRecipients={data.default_recipients}
              isResearchTeam={isResearchTeam}
              onCreated={(id) => show(String(id))}
            />
          )}

          {threadId && (
            <ConversationPanel
              key={threadId}
              conversationId={threadId}
              recipientOptions={data.recipient_options}
              height="calc(100vh - 360px)"
            />
          )}

          {view === 'fee' && !threadId && (
            <Center h={160}>
              <Loader size="sm" />
            </Center>
          )}

          {isListView &&
            (threads.isLoading ? (
              <Center h={120}>
                <Loader size="sm" />
              </Center>
            ) : (
              <ThreadList
                threads={list}
                onSelect={(thread) => show(String(thread.id))}
                empty="No conversations yet."
              />
            ))}
        </Stack>
      </Drawer>
    </>
  );
}
