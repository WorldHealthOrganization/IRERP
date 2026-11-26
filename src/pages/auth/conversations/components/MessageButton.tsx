import { Badge, Button } from '@mantine/core';
import { IconMessage } from '@tabler/icons-react';

/** "Message" button with the unread count, used wherever a message drawer opens. */
export default function MessageButton({
  unread = 0,
  onClick,
}: {
  unread?: number;
  onClick: () => void;
}) {
  return (
    <Button
      size="xs"
      radius="md"
      variant="outline"
      leftSection={<IconMessage size={16} />}
      rightSection={
        !!unread && (
          <Badge size="xs" color="red" circle={unread < 10}>
            {unread}
          </Badge>
        )
      }
      onClick={onClick}
      data-testid="open-message-drawer"
    >
      Message
    </Button>
  );
}
