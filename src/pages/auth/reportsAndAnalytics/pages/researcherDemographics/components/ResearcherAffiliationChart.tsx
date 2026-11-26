import { DonutChart } from '@mantine/charts';
import { Box, Card, Group, Stack, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import queryGenerator from '@utils/queryGenerator';
import { useCombinedDistributionReport } from '../../../hooks/useResearcherDemographicsReport';

export default function ResearcherAffiliationChart({
  query,
}: {
  query: string;
}) {
  const [{ affiliationData: chartData }] = useCombinedDistributionReport({
    query: queryGenerator(query),
  });

  const total = chartData.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Researcher Affiliation
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Distribution by institution type
      </Text>

      <ChartWrapper data={chartData as unknown as Record<string, unknown>[]}>
        <Group align="center" justify="center" gap={60}>
          <Box pos="relative">
            <DonutChart
              data={chartData}
              withTooltip
              size={220}
              thickness={30}
              paddingAngle={0}
              pieProps={
                {
                  // Manually create segments with white gaps?
                  // Mantine DonutChart paddingAngle handles gaps, but styles in image are unique.
                  // Using standard DonutChart for now.
                }
              }
            />
          </Box>

          <Stack gap="md" w={350}>
            {chartData.map((item) => (
              <Group
                key={item.name}
                justify="space-between"
                w="100%"
                wrap="nowrap"
              >
                <Group gap="xs">
                  <Box
                    w={12}
                    h={12}
                    bg={item.color}
                    style={{ borderRadius: 2 }}
                  />
                  <Text size="sm" fw={500}>
                    {item.name}
                  </Text>
                </Group>
                <Group gap={4}>
                  <Text size="sm" fw={700}>
                    {item.value.toLocaleString()}
                  </Text>
                  <Text size="xs" c="dimmed">
                    ({((item.value / total) * 100).toFixed(1)}%)
                  </Text>
                </Group>
              </Group>
            ))}
          </Stack>
        </Group>
      </ChartWrapper>
    </Card>
  );
}
