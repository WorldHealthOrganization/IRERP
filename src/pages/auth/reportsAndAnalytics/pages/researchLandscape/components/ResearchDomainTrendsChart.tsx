import { LineChart } from '@mantine/charts';
import { Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useResearchDomainTrend } from '../../../hooks/useTrendReports';

export default function ResearchDomainTrendsChart({
  query,
}: {
  query: string;
}) {
  const [domainSeries, { data: domainData }] = useResearchDomainTrend({
    query,
  });
  const domainChartData = domainData?.data?.results || [];

  const years = domainChartData
    .map((d: { year: string | number }) => Number(d.year))
    .filter((y: number) => !isNaN(y));
  const minYear = years.length > 0 ? Math.min(...years) : 0;
  const maxYear = years.length > 0 ? Math.max(...years) : 0;
  const yearsCount = maxYear - minYear > 0 ? maxYear - minYear + 1 : 0;

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb="xs">
        Research Domain Trends ({minYear}-{maxYear})
      </Title>
      <Text c="dimmed" size="sm" mb="md">
        {yearsCount}-year trends by research domain
      </Text>
      <ChartWrapper
        data={domainChartData as unknown as Record<string, unknown>[]}
      >
        <LineChart
          h={350}
          data={domainChartData}
          dataKey="year"
          series={domainSeries || []}
          curveType="monotone" // Smooth lines
          withLegend
          withTooltip
          gridAxis="xy"
        />
      </ChartWrapper>
    </Card>
  );
}
