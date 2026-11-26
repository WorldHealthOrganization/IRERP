import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useMonthlyTrendsReport } from '../../../hooks/useOperationalReport';

export default function MonthlyTrendsChart({ query }: { query: string }) {
  const { data } = useMonthlyTrendsReport({
    query,
  });

  const chartData = data?.data?.results || [];

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Monthly Trends
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Proposals, amendments, and SAE/AEs by month
      </Text>

      <Box pos="relative" h={300}>
        <ChartWrapper data={chartData as unknown as Record<string, unknown>[]}>
          <BarChart
            h={300}
            data={chartData}
            dataKey="year"
            type="default"
            withLegend
            legendProps={{ verticalAlign: 'bottom' }}
            series={[
              { name: 'proposals', label: 'Proposals', color: 'blue.6' },
              { name: 'amendments', label: 'Amendments', color: 'teal.5' },
              { name: 'sae', label: 'SAE/AEs', color: 'red.5' },
            ]}
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
