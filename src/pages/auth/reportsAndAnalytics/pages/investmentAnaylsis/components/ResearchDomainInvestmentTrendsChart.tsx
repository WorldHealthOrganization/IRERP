import { LineChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import currencyFormatter from '@utils/stringUtils';
import { useResearchDomainInvestmentTrendsReport } from '../../../hooks/researchInvestmentReportQueries';

export default function ResearchDomainInvestmentTrendsChart({
  query,
}: {
  query: string;
}) {
  const [domainSeries, { data: domainData }] =
    useResearchDomainInvestmentTrendsReport({ query });

  const chartData = domainData?.data?.results || [];
  const years = chartData
    .map((d: { year: string | number }) => Number(d.year))
    .filter((y: number) => !isNaN(y));
  const minYear = years.length > 0 ? Math.min(...years) : 0;
  const maxYear = years.length > 0 ? Math.max(...years) : 0;
  const yearsCount = maxYear - minYear > 0 ? maxYear - minYear + 1 : 0;

  return (
    <Card shadow="sm" radius="md" p="md" h="100%">
      <Title order={6} mb={4}>
        {yearsCount}-Year Research Domain Investment Trends
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Total investment per research domain from {minYear} to {maxYear} (in
        millions)
      </Text>

      <Box pos="relative" h={300}>
        <ChartWrapper data={chartData as unknown as Record<string, unknown>[]}>
          <LineChart
            h={300}
            data={chartData}
            dataKey="year"
            withLegend
            legendProps={{ verticalAlign: 'bottom' }}
            yAxisProps={{
              tickFormatter: (value) => currencyFormatter(value || 0),
              width: 150,
            }}
            valueFormatter={(value) => currencyFormatter(value || 0)}
            series={domainSeries}
            curveType="monotone"
            strokeWidth={2}
            withDots={true}
            dotProps={{ r: 4, strokeWidth: 2 }}
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
