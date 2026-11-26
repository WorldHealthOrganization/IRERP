import { DonutChart } from '@mantine/charts';
import { Box, Card, Group, Stack, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useCombinedDistributionReport } from '../../../hooks/useResearcherDemographicsReport';

export default function NationalityChart({ query }: { query: string }) {
  const [{ nonStudentData: chartData }] = useCombinedDistributionReport({
    query,
  });
  const checkedChartData = chartData?.every((i) => Number(i.value) === 0)
    ? []
    : chartData;
  return (
    <Card shadow="sm" radius="md" p="md" h="100%">
      <Title order={6} mb={4}>
        Non-Student Nationality
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        National vs International researchers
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
              <Box
                w={12}
                h={12}
                bg={
                  chartData.find((item) =>
                    item.name.toLowerCase().includes('national'),
                  )?.color
                }
                style={{ borderRadius: 2 }}
              />
              <Text size="sm" c="dimmed">
                National
              </Text>
            </Group>
            <Group gap="xs">
              <Box
                w={12}
                h={12}
                bg={
                  chartData.find((item) =>
                    item.name.toLowerCase().includes('international'),
                  )?.color
                }
                style={{ borderRadius: 2 }}
              />
              <Text size="sm" c="dimmed">
                International
              </Text>
            </Group>
          </Group>
        </Stack>
      </ChartWrapper>
    </Card>
  );
}
