import { Box, Text } from '@mantine/core';

export default function PageHeader() {
  return (
    <Box>
      <Text size="xl" fw={600} mb={4}>
        Protocol Reports
      </Text>
      <Text size="sm" c="dimmed">
        Integrated Research Ethics Review Platform
      </Text>
    </Box>
  );
}
