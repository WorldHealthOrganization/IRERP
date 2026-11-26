import { SimpleGrid } from '@mantine/core';
import { useGeographicDistributionReport } from '@pages/auth/reportsAndAnalytics/hooks/useGeographicDistributionReport';
import {
  IconArrowDown,
  IconArrowUp,
  IconMapPin,
  IconWorld,
} from '@tabler/icons-react';
import { SummaryCard } from '../../../components/SummaryCard';

export default function SummaryCards({ query }: { query: string }) {
  const { data } = useGeographicDistributionReport({
    query,
  });

  const stats = {
    total_nationwide_research: data?.data?.nationwide_research || 0,
    province_with_highest_research:
      data?.data?.highest_research_province || 'N/A',
    province_with_lowest_research:
      data?.data?.lowest_research_province || 'N/A',
    active_provinces: data?.data?.active_provinces || 0,
  };

  if (!stats) return null;

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
      <SummaryCard
        title="Nationwide Research"
        value={stats.total_nationwide_research}
        icon={IconWorld}
        color="indigo"
        variant="filled"
      />
      <SummaryCard
        title="Highest Research Province"
        value={stats.province_with_highest_research}
        icon={IconArrowUp}
        color="green"
        variant="filled"
      />
      <SummaryCard
        title="Lowest Research Province"
        value={stats.province_with_lowest_research}
        icon={IconArrowDown}
        color="red"
        variant="filled"
      />
      <SummaryCard
        title="Active Provinces"
        value={stats.active_provinces}
        icon={IconMapPin}
        color="blue"
        variant="filled"
      />
    </SimpleGrid>
  );
}
