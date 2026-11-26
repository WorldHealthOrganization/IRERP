import { DonutChart } from '@mantine/charts';
import { Box, Card, Group, Stack, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useCombinedDistributionReport } from '../../../hooks/useResearcherDemographicsReport';

export default function GenderDistributionChart({ query }: { query: string }) {
  const [{ genderData: chartData }] = useCombinedDistributionReport({
    query,
  });

  // Calculate specific values for legend
  const male = chartData.find((d) => d.name.toLowerCase().includes('male'));
  const female = chartData.find((d) => d.name.toLowerCase().includes('female'));

  const checkedChartData = chartData?.every((i) => Number(i.value) === 0)
    ? []
    : chartData;
  return (
    <Card shadow="sm" radius="md" p="md" h="100%">
      <Title order={6} mb={4}>
        Gender Distribution
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Male vs Female researchers
      </Text>

      <ChartWrapper
        data={checkedChartData as unknown as Record<string, unknown>[]}
      >
        <Stack align="center" gap="xl">
          <Box pos="relative">
            <DonutChart
              data={chartData}
              withTooltip
              size={160}
              thickness={20}
              paddingAngle={0}
            />
          </Box>

          <Group gap="xl">
            <Group gap="xs">
              <Box w={12} h={12} bg={male?.color} style={{ borderRadius: 2 }} />
              <Text size="sm" c="dimmed">
                Male: {male?.value?.toLocaleString()}
              </Text>
            </Group>
            <Group gap="xs">
              <Box
                w={12}
                h={12}
                bg={female?.color}
                style={{ borderRadius: 2 }}
              />
              <Text size="sm" c="dimmed">
                Female: {female?.value?.toLocaleString()}
              </Text>
            </Group>
          </Group>
        </Stack>
      </ChartWrapper>
    </Card>
  );
}
