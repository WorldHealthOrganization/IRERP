import {
  Card,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { ReactNode } from 'react';

export default function COINoticeCard({
  color,
  title,
  children,
  action,
  testId,
}: {
  testId: string;
  color: 'orange' | 'blue' | 'gray';
  title: ReactNode;
  children: ReactNode;
  action?: ReactNode;
}) {
  const theme = useMantineTheme();

  return (
    <Card
      data-testid={testId}
      bg={`${color}.0`}
      radius="lg"
      p="xs"
      style={{ border: `1px solid ${theme.colors[color][7]}` }}
      mb={rem(16)}
    >
      <Group justify="space-between" align="flex-start" gap="xs" mb={rem(8)}>
        <Text fw={500} c={`${color}.10`} size="caption_l">
          {title}
        </Text>
        {action}
      </Group>
      <Flex gap="xs">
        <IconInfoCircle size={16} color="gray" style={{ flexShrink: 0 }} />
        <Stack gap={rem(4)} mb="xs">
          {children}
        </Stack>
      </Flex>
    </Card>
  );
}
