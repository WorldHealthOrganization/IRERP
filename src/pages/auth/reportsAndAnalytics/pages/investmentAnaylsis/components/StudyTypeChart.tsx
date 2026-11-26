import { LineChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import currencyFormatter from '@utils/stringUtils';
import { useInvestmentByStudyTypeReport } from '../../../hooks/researchInvestmentReportQueries';

export default function StudyTypeChart({ query }: { query: string }) {
  const { data } = useInvestmentByStudyTypeReport({
    query,
  });

  const chartData = data?.data?.results || [];

  return (
    <Card shadow="sm" radius="md" p="md" h="100%">
      <Title order={6} mb={4}>
        Investment by Study Type
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Observational vs Interventional investment trends (in millions)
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
            series={[
              {
                name: 'observational',
                label: 'Observational',
                color: 'blue.6',
              },
              {
                name: 'interventional',
                label: 'Interventional',
                color: 'orange.6',
              },
            ]}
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
