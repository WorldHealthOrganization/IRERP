import { Center, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconBellZ } from '@tabler/icons-react';

export default function Nodata() {
  return (
    <Center h="100%" py="xl" mih={250}>
      <Stack align="center" gap="xs">
        <ThemeIcon size={64} radius="100%" variant="light" color="gray">
          <IconBellZ size={32} stroke={1.5} />
        </ThemeIcon>
        <Text fw={600} size="md" c="dark.3" mt="sm">
          You're all caught up!
        </Text>
        <Text size="sm" c="dimmed" ta="center" maw={250}>
          There are currently no new alerts or reminders for you.
        </Text>
      </Stack>
    </Center>
  );
}
