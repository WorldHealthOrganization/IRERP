import { Card } from '@mantine/core';
import { DonutChart } from '@components/charts/DonutChart';
import { useResearchInvestmentByFundingSourceReport } from '@pages/auth/reportsAndAnalytics/hooks/researchInvestmentReportQueries';

export default function FundingSourceChart({ query }: { query: string }) {
  const [report] = useResearchInvestmentByFundingSourceReport({ query });

  return (
    <Card shadow="sm" radius="md" p="md" h="100%">
      <DonutChart
        title="Funding Source Distribution"
        description="National vs International funding"
        data={report}
      />
    </Card>
  );
}
