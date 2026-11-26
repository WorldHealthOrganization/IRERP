import { SimpleGrid } from '@mantine/core';
import {
  IconAlertTriangle,
  IconBox,
  IconClipboardCheck,
  IconFileAnalytics,
  IconFileText,
  IconRefresh,
  IconReportMedical,
} from '@tabler/icons-react';
import { SummaryCard } from '../../../components/SummaryCard';
import { useOperationalStatsReport } from '../../../hooks/useOperationalReport';

export default function SummaryCards({ query }: { query: string }) {
  const { data } = useOperationalStatsReport({
    query,
  });

  const stats = data?.data;

  if (!stats) return null;

  return (
    <>
      <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md" mb="md">
        <SummaryCard
          title="New Proposals"
          value={stats.new_proposals.toLocaleString()}
          icon={IconFileText}
          color="blue"
          variant="filled"
        />
        <SummaryCard
          title="Resubmissions"
          value={stats.resubmissions}
          icon={IconRefresh}
          color="cyan"
          variant="filled"
        />
        <SummaryCard
          title="Amendments"
          value={stats.amendments}
          icon={IconFileAnalytics}
          color="teal"
          variant="filled"
        />
        <SummaryCard
          title="SAE/AEs Reported"
          value={stats.sae_reported}
          icon={IconAlertTriangle}
          color="orange"
          variant="filled"
        />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
        <SummaryCard
          title="Monitoring Visits"
          value={stats.monitoring_visits.toLocaleString()}
          icon={IconClipboardCheck}
          color="blue"
          variant="filled"
        />
        <SummaryCard
          title="Deviation Reports"
          value={stats.deviation_reports}
          icon={IconReportMedical}
          color="orange"
          variant="filled"
        />
        <SummaryCard
          title="Samples Shipped Abroad"
          value={stats.samples_shipped.toLocaleString()}
          icon={IconBox}
          color="indigo"
          variant="filled"
        />
      </SimpleGrid>
    </>
  );
}
