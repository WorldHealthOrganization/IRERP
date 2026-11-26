import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useResearchDomainInvestmentReport } from '@pages/auth/reportsAndAnalytics/hooks/researchInvestmentReportQueries';
import { generateDistinctColors } from '@utils/colors.utils';
import currencyFormatter from '@utils/stringUtils';

export default function ResearchDomainChart({ query }: { query: string }) {
  const researchDomainReport = useResearchDomainInvestmentReport({
    query,
  });
  const domainData = researchDomainReport?.data?.data?.results || [];

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb="xs">
        Research Domain Distribution
      </Title>
      <Text c="dimmed" size="sm" mb="md">
        Protocols by primary research domain
      </Text>
      <Box h={300}>
        <ChartWrapper data={domainData as unknown as Record<string, unknown>[]}>
          <BarChart
            h={300}
            data={domainData}
            dataKey="research_domain__value"
            valueFormatter={(value) => currencyFormatter(value)}
            series={[
              {
                name: 'total_investment',
                label: 'Investment',
                color: generateDistinctColors(1)[0],
              },
            ]}
            orientation="vertical"
            yAxisProps={{ width: 150 }}
            withTooltip
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
