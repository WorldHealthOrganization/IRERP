import { Stack, Text, rem } from '@mantine/core';

interface SidebarWelcomeProps {
  userName: string;
}

const SidebarWelcome = ({ userName }: SidebarWelcomeProps) => {
  return (
    <Stack px={rem(12)} gap={0}>
      <Text fz="body_s" fw={600}>
        Welcome back,
      </Text>
      <Text fz="body_s" fw={600}>
        {userName}
      </Text>
    </Stack>
  );
};

export default SidebarWelcome;
