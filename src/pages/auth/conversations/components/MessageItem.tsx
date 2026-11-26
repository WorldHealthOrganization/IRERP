import { IMessage } from '@/interface/conversation.interface';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  Badge,
  Box,
  Button,
  Card,
  Group,
  Paper,
  Stack,
  Text,
  TypographyStylesProvider,
} from '@mantine/core';
import { IconInfoCircle, IconPaperclip } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { attachmentUrl } from '../hooks/useConversations';
import { openRespondReceiptModal } from './RespondReceiptModal';

const REQUEST_STATUS: Record<string, { label: string; c: string; bg: string }> =
  {
    open: { label: 'Awaiting response', c: 'orange.9', bg: 'orange.1' },
    fulfilled: { label: 'Done', c: 'green.9', bg: 'green.1' },
    confirmed: { label: 'Confirmed', c: 'green.9', bg: 'green.1' },
    disputed: { label: 'Problem reported', c: 'red.9', bg: 'red.1' },
    cancelled: { label: 'Cancelled', c: 'gray.9', bg: 'gray.1' },
  };

interface MessageItemProps {
  message: IMessage;
  conversationId: ID;
  /** Unread when the conversation was opened */
  isNew?: boolean;
}

/** One message, labelled with the sender's role (never their name). */
export default function MessageItem({
  message,
  conversationId,
  isNew = false,
}: MessageItemProps) {
  if (message.message_type === 'system') {
    return (
      <Group justify="center" data-testid={`message-${message.id}`}>
        <Paper bg="gray.1" px="sm" py={4} radius="xl">
          <Group gap={6} wrap="nowrap">
            <IconInfoCircle size={14} color="gray" />
            <Box
              fz="caption_m"
              c="dimmed"
              dangerouslySetInnerHTML={{ __html: message.body }}
            />
            <Text fz="caption_s" c="dimmed">
              {dayjs(message.created_at).format('hh:mm A')}
            </Text>
          </Group>
        </Paper>
      </Group>
    );
  }

  const status = REQUEST_STATUS[message.request_status];
  const isRequest = message.message_type === 'request';

  return (
    <Group
      justify={message.is_mine ? 'flex-end' : 'flex-start'}
      data-testid={`message-${message.id}`}
    >
      <Card
        maw="85%"
        miw={240}
        withBorder
        radius="md"
        shadow="xs"
        p="xs"
        bg={message.is_mine ? 'blue.0' : undefined}
        style={
          isRequest
            ? { borderColor: 'var(--mantine-color-orange-3)' }
            : isNew
              ? {
                  borderColor: 'var(--mantine-color-blue-3)',
                  borderLeft: '3px solid var(--mantine-color-blue-6)',
                }
              : undefined
        }
      >
        <Stack gap="xs">
          <Group justify="space-between" gap="xs" wrap="nowrap">
            <Badge
              variant="light"
              size="xs"
              color="blue.9"
              bg="blue.1"
              tt="none"
            >
              {message.is_mine
                ? `You (${message.sender_label})`
                : message.sender_label}
            </Badge>
            <Text fz="caption_m" c="dimmed">
              {dayjs(message.created_at).format('hh:mm A')}
            </Text>
          </Group>

          {isRequest && (
            <Group gap={6}>
              <Badge size="xs" tt="none" c="orange.9" bg="orange.1">
                {message.request_kind === 'bank_details'
                  ? 'Bank details request'
                  : 'Payment confirmation request'}
              </Badge>
              {status && (
                <Badge size="xs" tt="none" c={status.c} bg={status.bg}>
                  {status.label}
                </Badge>
              )}
            </Group>
          )}

          <TypographyStylesProvider fz="caption_l" p={0}>
            <div dangerouslySetInnerHTML={{ __html: message.body }} />
          </TypographyStylesProvider>

          {!!message.attachments.length && (
            <Group gap={6}>
              {message.attachments.map((file) => (
                <Button
                  key={file.id}
                  size="compact-xs"
                  variant="light"
                  radius="md"
                  leftSection={<IconPaperclip size={12} />}
                  onClick={() =>
                    downloadAuthFile(
                      attachmentUrl(conversationId, file.id),
                      'preview',
                      file.title || file.name,
                    )
                  }
                >
                  {file.title || file.name}
                </Button>
              ))}
            </Group>
          )}

          {message.can_respond && message.payout && (
            <Group gap="xs">
              <Button
                size="xs"
                radius="md"
                data-testid={`confirm-receipt-${message.payout}`}
                onClick={() =>
                  openRespondReceiptModal(message.payout as ID, true)
                }
              >
                Confirm received
              </Button>
              <Button
                size="xs"
                radius="md"
                variant="outline"
                color="red"
                onClick={() =>
                  openRespondReceiptModal(message.payout as ID, false)
                }
              >
                Report a problem
              </Button>
            </Group>
          )}
        </Stack>
      </Card>
    </Group>
  );
}
