import { SimpleGrid, Stack } from '@mantine/core';
import AgeDistributionChart from '../components/AgeDistributionChart';
import GenderDistributionChart from '../components/GenderDistributionChart';
import NationalityChart from '../components/NationalityChart';
import QualificationLevelChart from '../components/QualificationLevelChart';
import ResearchAreaDistributionChart from '../components/ResearchAreaDistributionChart';
import ResearcherAffiliationChart from '../components/ResearcherAffiliationChart';
import ResearcherGrowthChart from '../components/ResearcherGrowthChart';
import StudentNationalityChart from '../components/StudentNationalityChart';
import SummaryCards from '../components/SummaryCards';
import TopResearchersTable from '../components/TopResearchersTable';

export default function DashboardTab({ query }: { query: string }) {
  return (
    <Stack gap="xl">
      <SummaryCards query={query} />
      <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
        <GenderDistributionChart query={query} />
        <NationalityChart query={query} />
        <StudentNationalityChart query={query} />
      </SimpleGrid>
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl">
        <AgeDistributionChart query={query} />
        <QualificationLevelChart query={query} />
      </SimpleGrid>
      <ResearcherAffiliationChart query={query} />
      <ResearcherGrowthChart query={query} />
      <ResearchAreaDistributionChart query={query} />
      <TopResearchersTable query={query} />
    </Stack>
  );
}
