import { Center, rem, Stack, Text } from '@mantine/core';

const NoNotificationComponent = () => {
  return (
    <div>
      <Center h={rem(200)}>
        <Stack gap={rem(8)} align="center">
          <Text size="body_m" fw={500} c="dark">
            No notifications yet
          </Text>
          <Text size="caption_l" c="dimmed" ta="center">
            You'll see notifications here when there's activity
          </Text>
        </Stack>
      </Center>
    </div>
  );
};

export default NoNotificationComponent;
