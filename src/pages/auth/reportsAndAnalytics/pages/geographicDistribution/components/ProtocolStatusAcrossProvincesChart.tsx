import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useProtocolStatusAcrossProvincesReport } from '@pages/auth/reportsAndAnalytics/hooks/useGeographicDistributionReport';

export default function ProtocolStatusAcrossProvincesChart({
  query,
}: {
  query: string;
}) {
  const [data, series] = useProtocolStatusAcrossProvincesReport({
    query,
  });

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Protocol Status Across Provinces
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Submitted, Under Review, Approved, Rejected, Completed
      </Text>

      <Box pos="relative" h={300}>
        <ChartWrapper data={data as unknown as Record<string, unknown>[]}>
          <BarChart
            h={300}
            data={data}
            dataKey="province"
            type="stacked"
            series={series}
            withLegend
            xAxisProps={{
              interval: 0,
              tickFormatter: (value: string) =>
                value.length > 12 ? `${value.substring(0, 8)}...` : value,
            }}
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
