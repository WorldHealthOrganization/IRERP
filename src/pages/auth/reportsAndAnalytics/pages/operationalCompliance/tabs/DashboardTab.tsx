import { SimpleGrid, Stack } from '@mantine/core';
import ComplianceSummary from '../components/ComplianceSummary';
import MonthlyTrendsChart from '../components/MonthlyTrendsChart';
import OperationalMetricsChart from '../components/OperationalMetricsChart';
import SummaryCards from '../components/SummaryCards';

export default function DashboardTab({ query }: { query: string }) {
  return (
    <Stack gap="xl">
      <SummaryCards query={query} />
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl">
        <OperationalMetricsChart query={query} />
        <MonthlyTrendsChart query={query} />
      </SimpleGrid>
      <ComplianceSummary query={query} />
    </Stack>
  );
}
