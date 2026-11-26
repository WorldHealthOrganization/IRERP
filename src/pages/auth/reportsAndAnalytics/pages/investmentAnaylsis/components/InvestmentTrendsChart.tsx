import { AreaChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useInvestmentTrendsReport } from '@pages/auth/reportsAndAnalytics/hooks/researchInvestmentReportQueries';
import currencyFormatter from '@utils/stringUtils';

export default function InvestmentTrendsChart({ query }: { query: string }) {
  const { data } = useInvestmentTrendsReport({
    query,
  });

  const chartData = data?.data?.results || [];

  const years = chartData
    .map((d: { year: string | number }) => Number(d.year))
    .filter((y: number) => !isNaN(y));
  const minYear = years.length > 0 ? Math.min(...years) : 0;
  const maxYear = years.length > 0 ? Math.max(...years) : 0;
  const yearsCount = maxYear - minYear > 0 ? maxYear - minYear + 1 : 0;

  return (
    <Card shadow="sm" radius="md" p="md" h="100%">
      <Title order={6} mb={4}>
        {yearsCount}-Year Investment Trends
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Total investment growth from {minYear} to {maxYear} (in millions)
      </Text>

      <Box pos="relative" h={300}>
        <ChartWrapper data={chartData as unknown as Record<string, unknown>[]}>
          <AreaChart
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
            series={[
              { name: 'total', label: 'Total', color: 'blue.6' },
              { name: 'national', label: 'National', color: 'teal.6' },
              {
                name: 'international',
                label: 'International',
                color: 'orange.6',
              },
              { name: 'self_funded', label: 'Self Funded', color: 'purple.6' },
            ]}
            curveType="monotone"
            fillOpacity={0.1}
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
