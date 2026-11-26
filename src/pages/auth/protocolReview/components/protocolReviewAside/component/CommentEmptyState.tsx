import { Center, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconMessage } from '@tabler/icons-react';

export default function CommentEmptyState() {
  return (
    <Center h="100%">
      <Stack align="center" gap="md">
        <ThemeIcon
          size={60}
          radius="xl"
          variant="light"
          color="gray"
          style={{ opacity: 0.5 }}
        >
          <IconMessage size={32} stroke={1.5} />
        </ThemeIcon>
        <Text size="sm" c="dimmed" ta="center" style={{ maxWidth: 250 }}>
          No comments yet
        </Text>
      </Stack>
    </Center>
  );
}
