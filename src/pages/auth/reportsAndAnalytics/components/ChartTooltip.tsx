import {
  Box,
  Divider,
  Group,
  Paper,
  ScrollArea,
  Stack,
  Text,
} from '@mantine/core';

interface ChartTooltipProps {
  label?: string;
  payload?: unknown[];
  valueFormatter?: (value: number) => string;
}

export function ChartTooltip({
  label,
  payload,
  valueFormatter,
}: ChartTooltipProps) {
  if (!payload || payload.length === 0) return null;

  return (
    <Paper shadow="md" withBorder p="sm" radius="md">
      <Stack gap="xs">
        {label && (
          <Text fw={600} size="sm">
            {label}
          </Text>
        )}
        <Divider />
        <ScrollArea.Autosize mah={1000} type="auto">
          <Stack gap={4}>
            {payload.map((item, index) => (
              <Group key={index} justify="space-between" wrap="nowrap" gap="xl">
                <Group gap="xs" wrap="nowrap">
                  <Box
                    w={10}
                    h={10}
                    style={{
                      // @ts-expect-error fix later
                      backgroundColor: item.color || item.fill,
                      borderRadius: '50%',
                      flexShrink: 0,
                    }}
                  />
                  <Text size="xs" truncate maw={200}>
                    {/* @ts-expect-error fix later */}
                    {item.name}
                  </Text>
                </Group>
                <Text size="xs" fw={700}>
                  {/* @ts-expect-error fix later */}
                  {valueFormatter ? valueFormatter(item.value) : item.value}
                </Text>
              </Group>
            ))}
          </Stack>
        </ScrollArea.Autosize>
      </Stack>
    </Paper>
  );
}

export const getChartTooltipProps = (
  valueFormatter?: (value: number) => string,
) => ({
  content: (props: ChartTooltipProps) => (
    <ChartTooltip {...props} valueFormatter={valueFormatter} />
  ),
});
