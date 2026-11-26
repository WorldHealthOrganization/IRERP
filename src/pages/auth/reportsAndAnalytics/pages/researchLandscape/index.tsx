import { Box, Loader, Stack, Tabs } from '@mantine/core';
import { lazy, Suspense, useState } from 'react';
import ReportFrame from '../../components/reportFrame';
import useReportFilters from '../../hooks/useReportFilters';
import SummaryCards from './components/SummaryCards';

// Lazy load tab components
const DistributionTab = lazy(() => import('./tabs/DistributionTab'));
const TrendsTab = lazy(() => import('./tabs/TrendsTab'));
const StudyTypesTab = lazy(() => import('./tabs/StudyTypesTab'));

export default function ResearchLandscapeReport() {
  const [activeTab, setActiveTab] = useState<string | null>('distribution');
  const { query } = useReportFilters();

  return (
    <ReportFrame
      title="Research Landscape"
      subtitle="Comprehensive analysis of research domains, areas, and trends"
      inlineFilter
      printMeta={{
        title: 'Research Landscape Report',
        description: 'Comprehensive research landscape analysis',
      }}
      summary={<SummaryCards query={query} />}
      tabs={
        <Tabs
          value={activeTab}
          onChange={setActiveTab}
          variant="pills"
          radius="md"
        >
          <Tabs.List>
            <Tabs.Tab value="distribution" size="xs">
              Distribution
            </Tabs.Tab>
            <Tabs.Tab value="trends" size="xs">
              10-Year Trends
            </Tabs.Tab>
            <Tabs.Tab value="types" size="xs">
              Study Types
            </Tabs.Tab>
          </Tabs.List>
        </Tabs>
      }
      chart={
        <Box mt="md">
          <Suspense
            fallback={
              <Stack align="center" justify="center" h={300}>
                <Loader />
              </Stack>
            }
          >
            {activeTab === 'distribution' && <DistributionTab query={query} />}
            {activeTab === 'trends' && <TrendsTab query={query} />}
            {activeTab === 'types' && <StudyTypesTab query={query} />}
          </Suspense>
        </Box>
      }
    />
  );
}
