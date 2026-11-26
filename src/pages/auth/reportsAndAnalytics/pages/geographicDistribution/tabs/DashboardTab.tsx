import { Stack } from '@mantine/core';
import ClinicalTrialsChart from '../components/ClinicalTrialsChart';
import FundingSourceDistributionChart from '../components/FundingSourceDistributionChart';
import ProtocolStatusAcrossProvincesChart from '../components/ProtocolStatusAcrossProvincesChart';
import ResearchByPriorityAreaPerProvinceChart from '../components/ResearchByPriorityAreaPerProvinceChart';
import ResearchDistributionChart from '../components/ResearchDistributionChart';
import SummaryCards from '../components/SummaryCards';

export default function DashboardTab({ query }: { query: string }) {
  return (
    <Stack gap="xl">
      <SummaryCards query={query} />
      <ResearchDistributionChart query={query} />
      <ProtocolStatusAcrossProvincesChart query={query} />
      <ClinicalTrialsChart query={query} />
      <ResearchByPriorityAreaPerProvinceChart query={query} />
      <FundingSourceDistributionChart query={query} />
    </Stack>
  );
}
