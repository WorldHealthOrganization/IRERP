import { ModalContext } from '@components/Modals/components/ModalWrapper';
import Translation from '@components/Translation';
import {
  ActionIcon,
  Button,
  Group,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

interface SessionTimeoutModalProps extends ModalContext {
  innerProps: {
    timeRemainingSeconds: number;
    onStayLoggedIn: () => void;
    onLogout: () => void;
  };
}

export default function SessionTimeoutModal({
  context,
  id,
  innerProps,
}: SessionTimeoutModalProps) {
  const { timeRemainingSeconds, onStayLoggedIn, onLogout } = innerProps;
  const [countdown, setCountdown] = useState(timeRemainingSeconds);
  const theme = useMantineTheme();

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onLogout]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <Stack gap="lg">
      <Stack gap={0}>
        <Group justify="space-between">
          <Title order={6} fw={600}>
            <Translation tkey="sessionTimeout.warning.title" />
          </Title>
          <ActionIcon
            variant="subtle"
            bg="gray.1"
            c="gray"
            radius="lg"
            p={rem(4)}
            onClick={() => context.closeModal(id)}
          >
            <IconX size={rem(16)} />
          </ActionIcon>
        </Group>
        <Text fz="caption_l" c="dimmed" fw={400}>
          <Translation
            tkey="sessionTimeout.warning.message"
            options={{ time: formatTime(countdown) }}
          />
        </Text>
      </Stack>
      <Stack gap="xs">
        <Button
          w="100%"
          bg="orange.1"
          size="sm"
          c="orange.7"
          onClick={onStayLoggedIn}
          data-testid="stay-logged-in-button"
        >
          <Translation tkey="sessionTimeout.warning.stayLoggedIn" />
        </Button>

        <Button
          variant="outline"
          onClick={onLogout}
          w="100%"
          size="sm"
          style={{ borderColor: theme.colors.gray[2] }}
          data-testid="logout-now-button"
        >
          <Translation tkey="sessionTimeout.warning.logout" />
        </Button>
      </Stack>
    </Stack>
  );
}
