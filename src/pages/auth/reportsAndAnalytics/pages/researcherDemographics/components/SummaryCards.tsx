import { SimpleGrid } from '@mantine/core';
import {
  IconFlask,
  IconMan,
  IconSchool,
  IconUsers,
  IconWoman,
} from '@tabler/icons-react';
import { SummaryCard } from '../../../components/SummaryCard';
import { useResearcherStatsReport } from '../../../hooks/useResearcherDemographicsReport';

export default function SummaryCards({ query }: { query: string }) {
  const { data } = useResearcherStatsReport({
    query,
  });

  const stats = data?.data || {
    total_researchers: 0,
    male_researchers: 0,
    female_researchers: 0,
    student_researchers: 0,
    clinical_trial_researcher_percentage: 0,
  };

  if (!stats) return null;

  return (
    <SimpleGrid cols={{ base: 1, md: 4 }} spacing="md" mb="md">
      <SummaryCard
        title="Total Researchers"
        value={stats.total_researchers}
        icon={IconUsers}
        color="indigo"
        variant="filled"
      />
      <SummaryCard
        title="Male Researchers"
        value={stats.male_researchers}
        icon={IconMan}
        color="blue"
      />
      <SummaryCard
        title="Female Researchers"
        value={stats.female_researchers}
        icon={IconWoman}
        color="pink"
      />
      <SummaryCard
        title="Student Researchers"
        value={stats.student_researchers}
        icon={IconSchool}
        color="teal"
      />
      <SummaryCard
        title="Researchers Involved in Clinical Trials"
        value={`${stats.clinical_trial_researcher_percentage}%`}
        icon={IconFlask}
        color="orange"
      />
    </SimpleGrid>
  );
}
