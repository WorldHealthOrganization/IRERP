import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useClinicalTrialsReport } from '@pages/auth/reportsAndAnalytics/hooks/useGeographicDistributionReport';

export default function ClinicalTrialsChart({ query }: { query: string }) {
  const [data] = useClinicalTrialsReport({
    query,
  });

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Clinical Trials by Province
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Number of clinical trials conducted per province
      </Text>

      <Box pos="relative" h={300}>
        <ChartWrapper data={data as unknown as Record<string, unknown>[]}>
          <BarChart
            h={300}
            data={data}
            dataKey="name"
            series={[{ name: 'value', color: 'violet' }]}
            gridAxis="x"
            tickLine="y"
            yAxisProps={{ allowDecimals: false }}
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
