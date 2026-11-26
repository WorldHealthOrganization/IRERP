import { Card, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useComplianceSummaryReport } from '../../../hooks/useOperationalReport';

export default function ComplianceSummary({ query }: { query: string }) {
  const { data } = useComplianceSummaryReport({
    query,
  });

  const stats = data?.data;

  if (!stats) return null;

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Compliance Summary
      </Title>
      <Text c="dimmed" size="sm" mb="lg">
        Key compliance indicators at a glance
      </Text>

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        <Paper p="md" withBorder radius="md" bg="gray.0">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">
              On-Time Reports
            </Text>
            <Text size="xl" fw={700} c="green.7">
              {stats.on_time_reports}%
            </Text>
          </Stack>
        </Paper>

        <Paper p="md" withBorder radius="md" bg="gray.0">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">
              Deviation Rate
            </Text>
            <Text size="xl" fw={700} c="green.7">
              {stats.deviation_rate}%
            </Text>
          </Stack>
        </Paper>

        <Paper p="md" withBorder radius="md" bg="gray.0">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">
              SAE Response Time
            </Text>
            <Text size="xl" fw={700} c="green.7">
              {stats.sae_response_time} days
            </Text>
          </Stack>
        </Paper>

        <Paper p="md" withBorder radius="md" bg="gray.0">
          <Stack gap="xs">
            <Text size="sm" c="dimmed">
              Amendment Processing
            </Text>
            <Text size="xl" fw={700} c="orange.7">
              {stats.amendment_processing} days
            </Text>
          </Stack>
        </Paper>
      </SimpleGrid>
    </Card>
  );
}
