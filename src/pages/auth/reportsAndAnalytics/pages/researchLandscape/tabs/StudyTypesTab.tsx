import { DonutChart } from '@components/charts/DonutChart';
import {
  Card,
  RingProgress,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { ChartWrapper } from '@pages/auth/reportsAndAnalytics/components/ChartWrapper';
import {
  useReviewTypeReport,
  useSampleShipmentReport,
  useStudyDesignReport,
} from '../../../hooks/useStudyTypeReports';

export default function StudyTypesTab({ query }: { query: string }) {
  const [designChartData] = useStudyDesignReport({ query });
  const [reviewChartData] = useReviewTypeReport({ query });
  const { data: shipmentData } = useSampleShipmentReport({ query });

  const shipmentInfo = shipmentData?.data || {
    value: 0,
    shipped: 0,
    total: 0,
  };

  return (
    <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
      <Card shadow="sm" radius="md" p="md">
        <DonutChart
          title="Study Design"
          description="Observational vs Interventional"
          data={designChartData}
        />
      </Card>

      <Card shadow="sm" radius="md" p="md">
        <DonutChart
          title="Review Types"
          description="Full Board vs Expedited vs Exempt"
          data={reviewChartData}
        />
      </Card>

      {/* Sample Shipment */}
      <Card shadow="sm" radius="md" p="md">
        <Title order={6} mb="xs">
          Sample Shipment
        </Title>
        <Text c="dimmed" size="sm" mb="lg">
          Studies with samples shipped abroad
        </Text>
        <Stack align="center" gap="md">
          <ChartWrapper
            data={shipmentData as unknown as Record<string, unknown>[]}
          >
            <RingProgress
              size={180}
              thickness={16}
              roundCaps
              sections={[
                {
                  value: 100 - shipmentInfo?.value,
                  color: '#f1f3f5',
                },
                { value: shipmentInfo?.value, color: '#fb5607' },
              ]}
              label={
                <Text c="dark" fw={700} ta="center" size="xl">
                  {Number(shipmentInfo.value || 0).toFixed(2)}%
                </Text>
              }
            />
            <Stack gap={0} align="center">
              <Text fw={500}>
                {shipmentInfo.shipped} of {shipmentInfo.total}
              </Text>
              <Text size="sm" c="dimmed">
                studies
              </Text>
            </Stack>
          </ChartWrapper>
        </Stack>
      </Card>
    </SimpleGrid>
  );
}
