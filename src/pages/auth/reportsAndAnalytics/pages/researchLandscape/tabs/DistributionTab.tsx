import { SimpleGrid, Stack } from '@mantine/core';
import HealthConditionsTable from '../components/HealthConditionsTable';
import ResearchAreaChart from '../components/ResearchAreaChart';
import ResearchDomainChart from '../components/ResearchDomainChart';
import StudentAndCollaborationCharts from '../components/StudentAndCollaborationCharts';
import TopCollaboratingCountriesChart from '../components/TopCollaboratingCountriesChart';

export default function DistributionTab({ query }: { query: string }) {
  return (
    <Stack gap="xl">
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl">
        <ResearchDomainChart query={query} />
        <ResearchAreaChart query={query} />
      </SimpleGrid>
      {/* <ResearchAreaTable query={query} /> */}
      <HealthConditionsTable query={query} />
      <StudentAndCollaborationCharts query={query} />
      <TopCollaboratingCountriesChart query={query} />
    </Stack>
  );
}
