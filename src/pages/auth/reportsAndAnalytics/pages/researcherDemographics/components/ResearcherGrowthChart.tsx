import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useCombinedDistributionReport } from '../../../hooks/useResearcherDemographicsReport';

export default function ResearcherGrowthChart({ query }: { query: string }) {
  const [{ growthData: chartData }] = useCombinedDistributionReport({
    query,
  });

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Researcher Growth (5-Year)
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Year-over-year researcher registration
      </Text>

      <ChartWrapper data={chartData as unknown as Record<string, unknown>[]}>
        <Box pos="relative" h={300}>
          <BarChart
            h={300}
            data={chartData}
            dataKey="year"
            type="default"
            withLegend
            legendProps={{ verticalAlign: 'bottom' }}
            series={[
              { name: 'total', color: 'blue.8', label: 'Total Researchers' },
              { name: 'new', color: 'teal.5', label: 'New Registrations' },
            ]}
            barProps={{ barSize: 50 }}
          />
        </Box>
      </ChartWrapper>
    </Card>
  );
}
