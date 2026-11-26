import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import useResearchDomainReport from '../../../hooks/useResearchDomainReport';

export default function ResearchDomainChart({ query }: { query: string }) {
  const researchDomainReport = useResearchDomainReport({ query });
  const domainData = researchDomainReport?.data?.data?.data || [];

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
            dataKey="name"
            series={[{ name: 'value', label: 'Protocols', color: '#7209b7' }]}
            orientation="vertical"
            yAxisProps={{ width: 150 }}
            xAxisProps={{
              allowDecimals: false,
            }}
            withTooltip
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
