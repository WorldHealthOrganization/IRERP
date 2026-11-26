import { LineChart } from '@mantine/charts';
import { Card, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';

import {
  useCollaborationTrend,
  useStudentResearchGrowth,
} from '../../../hooks/useTrendReports';
import ResearchAreaTrendschart from '../components/ResearchAreaTrendschart';
import ResearchDomainTrendsChart from '../components/ResearchDomainTrendsChart';

export default function TrendsTab({ query }: { query: string }) {
  const [studentSeries, { data: studentData }] = useStudentResearchGrowth({
    query,
  });
  const studentChartData = studentData?.data?.results || [];

  const [collabSeries, { data: collabData }] = useCollaborationTrend({ query });
  const collabChartData = collabData?.data?.results || [];

  return (
    <Stack gap="xl">
      {/* Research Domain Trends */}
      <ResearchDomainTrendsChart query={query} />

      {/* Research Area Trends */}
      <ResearchAreaTrendschart query={query} />

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
        {/* Student Research Growth */}
        <Card shadow="sm" radius="md" p="md">
          <Title order={6} mb="xs">
            Student Research Growth
          </Title>
          <Text c="dimmed" size="sm" mb="md">
            Student vs Non-Student trends
          </Text>
          <ChartWrapper
            data={studentChartData as unknown as Record<string, unknown>[]}
          >
            <LineChart
              h={300}
              data={studentChartData}
              dataKey="year"
              series={studentSeries}
              curveType="monotone"
              withLegend
              withTooltip
              gridAxis="xy"
            />
          </ChartWrapper>
        </Card>

        {/* Collaboration Trends */}
        <Card shadow="sm" radius="md" p="md">
          <Title order={6} mb="xs">
            Collaboration Trends
          </Title>
          <Text c="dimmed" size="sm" mb="md">
            Domestic vs International over time
          </Text>
          <ChartWrapper
            data={collabChartData as unknown as Record<string, unknown>[]}
          >
            <LineChart
              h={300}
              data={collabChartData}
              dataKey="year"
              series={collabSeries}
              curveType="monotone"
              withLegend
              withTooltip
              gridAxis="xy"
            />
          </ChartWrapper>
        </Card>
      </SimpleGrid>
    </Stack>
  );
}
