import { SimpleGrid, Stack } from '@mantine/core';
import FundingSourceChart from '../components/FundingSourceChart';
import InvestmentTrendsChart from '../components/InvestmentTrendsChart';
import ResearchAreaInvestmentTrendsChart from '../components/ResearchAreaInvestmentTrendsChart';
import ResearchDomainChart from '../components/ResearchDomainChart';
import ResearchDomainInvestmentTrendsChart from '../components/ResearchDomainInvestmentTrendsChart';
import StudyTypeChart from '../components/StudyTypeChart';
import TopFundersTable from '../components/TopFundersTable';

export default function DistributionTab({ query }: { query: string }) {
  return (
    <Stack gap="xl">
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl">
        <ResearchDomainChart query={query} />
        <FundingSourceChart query={query} />
      </SimpleGrid>
      <InvestmentTrendsChart query={query} />
      <ResearchDomainInvestmentTrendsChart query={query} />
      <ResearchAreaInvestmentTrendsChart query={query} />
      <StudyTypeChart query={query} />
      <TopFundersTable query={query} />
    </Stack>
  );
}
