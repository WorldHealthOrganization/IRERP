import useFilter from '@hooks/useFilter';
import { Box, Loader, Stack } from '@mantine/core';
import queryGenerator from '@utils/queryGenerator';
import { lazy, Suspense } from 'react';
import ReportFrame from '../../components/reportFrame';

// Lazy load tab components
const DashboardTab = lazy(() => import('./tabs/DashboardTab'));

export default function IrcPerformanceReport() {
  const { filters } = useFilter({
    defaultQuery: {},
    noPagination: true,
  });

  const query = queryGenerator(filters);

  return (
    <ReportFrame
      title="IRC Performance"
      subtitle="Institutional Review Committee performance metrics and analysis"
      printMeta={{
        title: 'IRC Performance Report',
        description: 'Comprehensive detailed report on IRC performance',
      }}
      inlineFilter
      chart={
        <Box mt="md">
          <Suspense
            fallback={
              <Stack align="center" justify="center" h={300}>
                <Loader />
              </Stack>
            }
          >
            <DashboardTab query={query} />
          </Suspense>
        </Box>
      }
    />
  );
}
