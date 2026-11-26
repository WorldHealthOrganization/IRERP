import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useResearchByPriorityAreaPerProvinceReport } from '@pages/auth/reportsAndAnalytics/hooks/useGeographicDistributionReport';

export default function ResearchByPriorityAreaPerProvinceChart({
  query,
}: {
  query: string;
}) {
  const [data, series] = useResearchByPriorityAreaPerProvinceReport({
    query,
  });

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Research by Priority Area per Province
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Distribution of priority research areas across provinces
      </Text>

      <Box pos="relative" h={300}>
        <ChartWrapper data={data as unknown as Record<string, unknown>[]}>
          <BarChart
            h={300}
            data={data}
            dataKey="province"
            type="default"
            series={series}
            withLegend
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
