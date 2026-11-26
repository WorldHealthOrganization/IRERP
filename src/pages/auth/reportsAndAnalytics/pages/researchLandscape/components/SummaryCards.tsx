import { SimpleGrid } from '@mantine/core';
import useResearchLandScapeStats from '@pages/auth/reportsAndAnalytics/hooks/useResearchLandScapeStats';
import {
  IconFlask,
  IconSchool,
  IconSearch,
  IconWorld,
} from '@tabler/icons-react';
import { SummaryCard } from '../../../components/SummaryCard';

export default function SummaryCards({ query }: { query: string }) {
  const [stats] = useResearchLandScapeStats({ query });

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
      <SummaryCard
        title="Total Approved Research"
        value={stats?.total_protocols.toLocaleString() || 'N/A'}
        icon={IconFlask}
        color="blue"
        variant="filled"
      />
      {/* <SummaryCard
        title="Research Areas"
        value={stats?.total_research_areas || 'N/A'}
        icon={IconBook}
        color="cyan"
        variant="filled"
      /> */}
      <SummaryCard
        title="Student Research"
        value={stats?.total_student_research || 'N/A'}
        icon={IconSchool}
        color="teal"
        variant="filled"
      />
      <SummaryCard
        title="International Collab"
        value={stats?.total_international_collab || 'N/A'}
        icon={IconWorld}
        color="indigo"
        variant="filled"
      />
      <SummaryCard
        title="Total Number of Interventional Research"
        value={stats?.total_number_of_interventional_research || 'N/A'}
        icon={IconSearch}
        color="orange"
        variant="filled"
      />
    </SimpleGrid>
  );
}
