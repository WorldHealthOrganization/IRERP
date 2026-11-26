import { Box, Loader, Stack } from '@mantine/core';
import { lazy, Suspense } from 'react';
import ReportFrame from '../../components/reportFrame';
import useReportFilters from '../../hooks/useReportFilters';

const DashboardTab = lazy(() => import('./tabs/DashboardTab'));

export default function GeographicDistributionReport() {
  const { query } = useReportFilters();

  return (
    <ReportFrame
      title="Geographic Distribution"
      subtitle="Geographic distribution of research proposals"
      printMeta={{
        title: 'Geographic Distribution Report',
        description: 'Geographic distribution of research proposals',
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
