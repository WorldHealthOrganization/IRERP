import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import queryGenerator from '@utils/queryGenerator';
import { useCombinedDistributionReport } from '../../../hooks/useResearcherDemographicsReport';

export default function QualificationLevelChart({ query }: { query: string }) {
  const [{ qualificationData: chartData }] = useCombinedDistributionReport({
    query: queryGenerator(query),
  });

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Qualification Level
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Highest qualification held
      </Text>

      <ChartWrapper data={chartData as unknown as Record<string, unknown>[]}>
        <Box pos="relative" h={300}>
          <BarChart
            h={300}
            data={chartData}
            dataKey="name"
            series={[{ name: 'value', color: 'teal.5' }]}
            orientation="vertical"
            barProps={{ barSize: 40 }}
            yAxisProps={{ width: 80 }}
          />
        </Box>
      </ChartWrapper>
    </Card>
  );
}
