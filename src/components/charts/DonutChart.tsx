import {
  DonutChartCell,
  DonutChart as MantineDonutChart,
} from '@mantine/charts';
import { Box, Group, Stack, Text, Title } from '@mantine/core';
import { generateDistinctColors } from '@utils/colors.utils';

interface DonutChartProps {
  title: string;
  description?: string;
  data: Array<{ name: string; value: number; color?: string }>;
}

function ensureColors(
  data: Array<{ name: string; value: number; color?: string }>,
): DonutChartCell[] {
  const needsColors = data.some((item) => !item.color);
  if (!needsColors) return data as DonutChartCell[];

  const generated = generateDistinctColors(data.length);
  return data.map((item, i) => ({
    name: item.name,
    value: item.value,
    color: item.color || generated[i],
  }));
}

export function DonutChart({ title, description, data }: DonutChartProps) {
  const hasData =
    data.length > 0 && data.some((item) => Number(item.value) > 0);
  const chartData: DonutChartCell[] = hasData
    ? ensureColors(data)
    : [{ name: 'No Data', value: 1, color: 'gray.3' }];

  const legendData = hasData ? data : [];

  return (
    <Stack gap={0} style={{ display: 'flex', flexDirection: 'column' }}>
      <Box
        style={{
          height: '6.5rem',
          overflow: 'hidden',
        }}
      >
        <Title order={6} mb="xs">
          {title}
        </Title>
        {description && (
          <Text c="dimmed" size="sm">
            {description}
          </Text>
        )}
      </Box>

      <Stack align="start" gap="xs">
        <Box pos="relative">
          <MantineDonutChart
            data={chartData}
            mx="auto"
            tooltipDataSource="segment"
          />
        </Box>
        {legendData.length > 0 && (
          <Group gap="xs">
            {ensureColors(legendData).map((item) => (
              <Group key={item.name} gap={4}>
                <Box
                  w={8}
                  h={8}
                  style={{
                    borderRadius: '50%',
                    backgroundColor: item.color,
                  }}
                />
                <Text size="xs" c="dimmed">
                  {item.name}: {item.value}
                </Text>
              </Group>
            ))}
          </Group>
        )}
      </Stack>
    </Stack>
  );
}
