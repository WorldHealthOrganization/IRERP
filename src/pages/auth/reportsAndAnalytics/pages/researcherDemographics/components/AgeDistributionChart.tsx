import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import queryGenerator from '@utils/queryGenerator';
import { useCombinedDistributionReport } from '../../../hooks/useResearcherDemographicsReport';

export default function AgeDistributionChart({ query }: { query: string }) {
  const [{ ageData: chartData }] = useCombinedDistributionReport({
    query: queryGenerator(query),
  });

  const checkedChartData = chartData?.every((i) => Number(i.value) === 0)
    ? []
    : chartData;

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Age Distribution
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Researchers by age group
      </Text>

      <Box pos="relative" h={300}>
        <ChartWrapper
          data={checkedChartData as unknown as Record<string, unknown>[]}
        >
          <BarChart
            h={300}
            data={chartData}
            dataKey="name"
            series={[{ name: 'value', label: 'Researchers', color: 'blue.6' }]}
            barProps={{ barSize: 60 }}
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
