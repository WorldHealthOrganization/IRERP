import { Box, Center, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconChartBar } from '@tabler/icons-react';

interface EmptyChartStateProps {
  message?: string;
  height?: number | string;
}

export const EmptyChartState = ({
  message = 'Once data is available, the chart will be displayed here',
  height = 300,
}: EmptyChartStateProps) => {
  return (
    <Box
      pos="relative"
      h={height}
      style={{
        border: '1px dashed var(--mantine-color-gray-4)',
        borderRadius: 'var(--mantine-radius-md)',
        backgroundColor: 'var(--mantine-color-gray-0)',
      }}
    >
      <Center h="100%">
        <Stack align="center" gap="md">
          <ThemeIcon
            size={60}
            radius="xl"
            variant="light"
            color="gray"
            style={{ opacity: 0.5 }}
          >
            <IconChartBar size={32} stroke={1.5} />
          </ThemeIcon>
          <Text size="sm" c="dimmed" ta="center" style={{ maxWidth: 300 }}>
            {message}
          </Text>
        </Stack>
      </Center>
    </Box>
  );
};
