import { ReactNode } from 'react';
import { LineChart, LineChartProps } from '@mantine/charts';
import { Box, Group, Stack, Text, Title } from '@mantine/core';
import { EmptyChartState } from '@pages/auth/reportsAndAnalytics/components/EmptyChartState';

interface TrendChartProps extends Omit<
  LineChartProps,
  'data' | 'dataKey' | 'series'
> {
  title: string;
  description?: string;
  data: Record<string, unknown>[];
  dataKey: string;
  series: Array<{ name: string; label?: string; color: string }>;
  height?: number;
  emptyMessage?: string;
  headerRight?: ReactNode;
  filterContent?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

export function TrendChart({
  title,
  description,
  data,
  dataKey,
  series,
  height = 300,
  emptyMessage,
  headerRight,
  filterContent,
  footer,
  children,
  ...lineChartProps
}: TrendChartProps) {
  const hasData = data && data.length > 0;

  return (
    <Stack gap="md">
      <Group justify="space-between" wrap="nowrap" align="flex-start">
        <Stack gap={0}>
          <Title order={6}>{title}</Title>
          {description && (
            <Text c="dimmed" size="sm">
              {description}
            </Text>
          )}
        </Stack>
        {headerRight}
      </Group>

      {filterContent}

      {children}

      {hasData ? (
        <Box pos="relative" h={height}>
          <LineChart
            h={height}
            data={data}
            dataKey={dataKey}
            series={series}
            curveType="monotone"
            withLegend
            withTooltip
            gridAxis="xy"
            {...lineChartProps}
          />
        </Box>
      ) : (
        <EmptyChartState message={emptyMessage} height={height} />
      )}

      {footer}
    </Stack>
  );
}
