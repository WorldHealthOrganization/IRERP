import useFilter from '@hooks/useFilter';
import { Box, Loader, Stack } from '@mantine/core';
import queryGenerator from '@utils/queryGenerator';
import { lazy, Suspense } from 'react';
import ReportFrame from '../../components/reportFrame';
import SummaryCards from './components/SummaryCards';

// Lazy load tab components
const DistributionTab = lazy(() => import('./tabs/DistributionTab'));

export default function InvestmentAnalysisReport() {
  const { filters } = useFilter({
    defaultQuery: {},
    noPagination: true,
  });

  const query = queryGenerator(filters);

  return (
    <ReportFrame
      title="Investment Analysis"
      subtitle="Comprehensive analysis of research domains, areas, and trends"
      printMeta={{
        title: 'Investment Analysis Report',
        description: 'Comprehensive investment analysis',
      }}
      inlineFilter
      summary={<SummaryCards />}
      chart={
        <Box mt="md">
          <Suspense
            fallback={
              <Stack align="center" justify="center" h={300}>
                <Loader />
              </Stack>
            }
          >
            <DistributionTab query={query} />
          </Suspense>
        </Box>
      }
    />
  );
}
