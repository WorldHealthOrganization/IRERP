import { PieChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { Legend } from 'recharts';
import { useIrcTurnaroundReport } from '../../../hooks/useIrcPerformanceReport';

export default function TurnaroundTimeChart({ query }: { query: string }) {
  const [chartData] = useIrcTurnaroundReport({
    query,
  });

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Average Turnaround Time
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Percentage of IRCs by average turnaround time
      </Text>

      <ChartWrapper data={chartData as unknown as Record<string, unknown>[]}>
        <Box
          pos="relative"
          h={300}
          style={{ display: 'flex', justifyContent: 'center' }}
        >
          <PieChart
            data={chartData}
            withTooltip
            withLabels
            labelsType="percent"
            withLabelsLine
            labelsPosition="outside"
            size={220}
            w="70%"
          >
            <Legend align="right" layout="vertical" verticalAlign="middle" />
          </PieChart>
        </Box>
      </ChartWrapper>
    </Card>
  );
}
