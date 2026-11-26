import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useResearchDistributionReport } from '@pages/auth/reportsAndAnalytics/hooks/useGeographicDistributionReport';

export default function ResearchDistributionChart({
  query,
}: {
  query: string;
}) {
  const [data] = useResearchDistributionReport({
    query,
  });

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Research Distribution by Province
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Comparison of all research proposals by province
      </Text>

      <Box pos="relative" h={300}>
        <ChartWrapper data={data as unknown as Record<string, unknown>[]}>
          <BarChart
            h={300}
            data={data}
            dataKey="name"
            series={[{ name: 'value', color: 'blue.6' }]}
            orientation="vertical"
            type="default"
            gridAxis="x"
            tickLine="y"
            yAxisProps={{
              width: 100,
              interval: 0,
              tickFormatter: (value: string) =>
                value.length > 12 ? `${value.substring(0, 10)}...` : value,
            }}
            barProps={{ barSize: 30, radius: [0, 4, 4, 0] }}
            valueFormatter={(value) => `${value} proposals`}
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
