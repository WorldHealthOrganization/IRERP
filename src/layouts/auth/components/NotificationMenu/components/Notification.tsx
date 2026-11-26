import { AUTH_NOTIFICATIONS_ROUTE } from '@/route-names';
import {
  ActionIcon,
  Anchor,
  Card,
  Group,
  Stack,
  Text,
  rem,
} from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { NotificationTab } from './NotificationTab';

interface NotificationProps {
  setOpened: (value: boolean) => void;
}

export default function Notification({ setOpened }: NotificationProps) {
  return (
    <Card p={rem(16)} radius="xl" className="max-w-xl" withBorder>
      <Stack gap={rem(24)}>
        <Group justify="space-between">
          <Text size="body_m" fw={500}>
            Notifications
          </Text>
          <Group gap={rem(12)}>
            <Anchor
              component={Link}
              to={AUTH_NOTIFICATIONS_ROUTE}
              fz="caption_m"
              fw={500}
              c="blue.7"
              data-testid="view-all-notifications"
              onClick={() => setOpened(false)}
            >
              View all
            </Anchor>
            <ActionIcon
              variant="light"
              bg={'gray.1'}
              size={rem(24)}
              data-testid="action-icon"
              radius={'full'}
              onClick={() => setOpened(false)}
            >
              <IconX size={16} color="gray" />
            </ActionIcon>
          </Group>
        </Group>
        <NotificationTab setOpened={setOpened} />
      </Stack>
    </Card>
  );
}
