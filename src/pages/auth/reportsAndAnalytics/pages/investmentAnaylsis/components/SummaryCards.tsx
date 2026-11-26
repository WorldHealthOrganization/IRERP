import { SimpleGrid } from '@mantine/core';
import { useInvestmentSummary } from '@pages/auth/reportsAndAnalytics/hooks/researchInvestmentReportQueries';
import {
  IconBox,
  IconBuildingBank,
  IconCurrencyDollar,
  IconTrendingUp,
  IconUser,
  IconWorld,
} from '@tabler/icons-react';
import currencyFormatter from '@utils/stringUtils';
import { SummaryCard } from '../../../components/SummaryCard';

export default function SummaryCards({ query }: { query?: string }) {
  const statsQuery = useInvestmentSummary({ query });
  const stats = statsQuery?.data?.data || {
    total_investment: 0,
    national_funding: 0,
    international_funding: 0,
    self_funded: 0,
    yoy_growth: 0,
    top_funded_research_domain: 'N/A',
  };

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
      <SummaryCard
        title="Total Investment"
        value={currencyFormatter(stats.total_investment)}
        icon={IconCurrencyDollar}
        color="blue"
        variant="filled"
      />
      <SummaryCard
        title="National Funding"
        value={currencyFormatter(stats.national_funding)}
        icon={IconBuildingBank}
        color="cyan"
        variant="filled"
      />
      <SummaryCard
        title="International Funding"
        value={currencyFormatter(stats.international_funding)}
        icon={IconWorld}
        color="teal"
        variant="filled"
      />
      <SummaryCard
        title="Self Funded"
        value={currencyFormatter(stats.self_funded)}
        icon={IconUser}
        color="purple"
        variant="filled"
      />
      <SummaryCard
        title="YoY Growth"
        value={`${stats.yoy_growth}%`}
        icon={IconTrendingUp}
        color="indigo"
        variant="filled"
      />
      <SummaryCard
        title="Top-funded Research Domain"
        value={stats.top_funded_research_domain || 'N/A'}
        icon={IconBox}
        color="green"
        variant="filled"
      />
    </SimpleGrid>
  );
}
