import { Box, Loader, Stack } from '@mantine/core';
import { lazy, Suspense } from 'react';
import ReportFrame from '../../components/reportFrame';
import useReportFilters from '../../hooks/useReportFilters';

// Lazy load tab components
const DashboardTab = lazy(() => import('./tabs/DashboardTab'));

export default function ResearcherDemographicsReport() {
  const { query } = useReportFilters();

  return (
    <ReportFrame
      title="Researcher Demographics"
      subtitle="Analysis of researcher population, gender distribution, and affiliations"
      printMeta={{
        title: 'Researcher Demographics Report',
        description: 'Comprehensive analysis of researcher demographics',
      }}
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
