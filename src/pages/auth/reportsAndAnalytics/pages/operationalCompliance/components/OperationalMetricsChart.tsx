import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useOperationalMetricsReport } from '../../../hooks/useOperationalReport';

export default function OperationalMetricsChart({ query }: { query: string }) {
  const [chartData] = useOperationalMetricsReport({
    query,
  });

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Operational Metrics Overview
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Comparison of all operational metrics
      </Text>

      <Box pos="relative" h={300}>
        <ChartWrapper data={chartData as unknown as Record<string, unknown>[]}>
          <BarChart
            h={300}
            data={chartData}
            dataKey="name"
            series={[{ name: 'value', color: 'blue.6' }]}
            orientation="vertical"
            type="default"
            gridAxis="x"
            tickLine="y"
            yAxisProps={{ width: 100 }}
            barProps={{ barSize: 30 }}
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
