import { BarChart } from '@mantine/charts';
import { Box, Card, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import useTopCollaboratingCountriesReport from '../../../hooks/useTopCollaboratingCountriesReport';

export default function TopCollaboratingCountriesChart({
  query,
}: {
  query: string;
}) {
  const { data } = useTopCollaboratingCountriesReport({ query });

  const _dummyData = [
    { name: 'United States', value: 45, percentage: 30 },
    { name: 'United Kingdom', value: 35, percentage: 23 },
    { name: 'Australia', value: 25, percentage: 16 },
    { name: 'Germany', value: 20, percentage: 13 },
    { name: 'Canada', value: 15, percentage: 10 },
  ];

  const countryData = data?.data || [];
  const total = countryData?.reduce((acc, item) => acc + item.value, 0) || 1;

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb="xs">
        Top 5 External Collaborating Countries
      </Title>
      <Text c="dimmed" size="sm" mb="md">
        Percentage distribution of protocols each country is collaborating on
      </Text>
      <Box h={300}>
        <ChartWrapper
          data={countryData as unknown as Record<string, unknown>[]}
        >
          <BarChart
            h={300}
            data={countryData}
            dataKey="name"
            series={[{ name: 'value', label: 'Protocols', color: '#7209b7' }]}
            orientation="vertical"
            tickLine="y"
            valueFormatter={(value) =>
              `${value} (${((value / total) * 100).toFixed(1)}%)`
            }
          />
        </ChartWrapper>
      </Box>
    </Card>
  );
}
