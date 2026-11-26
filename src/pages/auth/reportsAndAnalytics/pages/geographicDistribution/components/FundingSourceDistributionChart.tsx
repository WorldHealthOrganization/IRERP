import { DonutChart } from '@mantine/charts';
import { Box, Card, Flex, Group, Stack, Text, Title } from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import { useFundingSourceDistributionReport } from '@pages/auth/reportsAndAnalytics/hooks/useGeographicDistributionReport';

export default function FundingSourceDistributionChart({
  query,
}: {
  query: string;
}) {
  const [data] = useFundingSourceDistributionReport({
    query,
  });

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Funding Source Distribution Across Provinces
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        National vs International funding by province
      </Text>

      <Box pos="relative">
        <ChartWrapper data={data as unknown as Record<string, unknown>[]}>
          <Flex wrap="wrap" justify="space-evenly" gap="md">
            {data.map((item) => (
              <Stack key={item.province} align="center" gap="xs">
                <Box pos="relative">
                  <DonutChart
                    size={130}
                    thickness={20}
                    data={
                      item.national === 0 && item.international === 0
                        ? [
                            {
                              name: 'No Data',
                              value: 1,
                              color: 'gray.3',
                            },
                          ]
                        : [
                            {
                              name: 'National Funding',
                              value: item.national,
                              color: 'blue.6',
                            },
                            {
                              name: 'International Funding',
                              value: item.international,
                              color: 'orange.6',
                            },
                          ]
                    }
                    withLabelsLine={false}
                    withLabels={false}
                    withTooltip={false}
                    startAngle={0}
                    endAngle={360}
                    chartLabel=""
                  />
                </Box>
                <Text fw={500} size="sm">
                  {item.province}
                </Text>
                <Group gap="xs">
                  <Group gap={4}>
                    <Box
                      w={8}
                      h={8}
                      style={{
                        borderRadius: '50%',
                        backgroundColor: '#228be6',
                      }}
                    />
                    <Text size="xs" c="dimmed">
                      {item.national}%
                    </Text>
                  </Group>
                  <Group gap={4}>
                    <Box
                      w={8}
                      h={8}
                      style={{
                        borderRadius: '50%',
                        backgroundColor: '#fd7e14',
                      }}
                    />
                    <Text size="xs" c="dimmed">
                      {item.international}%
                    </Text>
                  </Group>
                </Group>
              </Stack>
            ))}
          </Flex>

          <Group justify="center" mt="xl">
            <Group gap="xs">
              <Box
                w={10}
                h={10}
                style={{ borderRadius: '50%', backgroundColor: '#228be6' }}
              />
              <Text size="sm" c="dimmed">
                National Funding
              </Text>
            </Group>
            <Group gap="xs">
              <Box
                w={10}
                h={10}
                style={{ borderRadius: '50%', backgroundColor: '#fd7e14' }}
              />
              <Text size="sm" c="dimmed">
                International Funding
              </Text>
            </Group>
          </Group>
        </ChartWrapper>
      </Box>
    </Card>
  );
}
