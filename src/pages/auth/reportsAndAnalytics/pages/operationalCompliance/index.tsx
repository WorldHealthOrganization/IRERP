import useFilter from '@hooks/useFilter';
import { Box, Loader, Stack } from '@mantine/core';
import queryGenerator from '@utils/queryGenerator';
import { lazy, Suspense } from 'react';
import ReportFrame from '../../components/reportFrame';

// Lazy load tab components
const DashboardTab = lazy(() => import('./tabs/DashboardTab'));

export default function OperationalComplianceReport() {
  const { filters } = useFilter({
    defaultQuery: {},
    noPagination: true,
  });

  const query = queryGenerator(filters);

  return (
    <ReportFrame
      title="Operational & Compliance"
      subtitle="Track proposals, amendments, adverse events, and compliance metrics"
      printMeta={{
        title: 'Operational & Compliance Report',
        description:
          'Comprehensive report on operational metrics and compliance status',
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
