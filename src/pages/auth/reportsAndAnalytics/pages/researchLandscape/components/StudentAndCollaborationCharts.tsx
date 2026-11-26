import { Card, SimpleGrid } from '@mantine/core';
import { DonutChart } from '@components/charts/DonutChart';
import useImplementationTypeReport from '../../../hooks/useImplementationTypeReport';
import useResearchCollabReport from '../../../hooks/useResearchCollabReport';
import useStudentResearchTypeReport from '../../../hooks/useStudentResearchTypeReport';

export default function StudentAndCollaborationCharts({
  query,
}: {
  query: string;
}) {
  const studentResearchReport = useStudentResearchTypeReport({ query });
  const collaborationReport = useResearchCollabReport({ query });
  const [implementationData] = useImplementationTypeReport({ query });

  const studentData = studentResearchReport?.data?.data?.data || [];
  const collabData = collaborationReport?.data?.data?.results || [];

  return (
    <Card shadow="sm" radius="md" p="md">
      <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
        <DonutChart
          title="Student vs Non-Student Research"
          description="Research by researcher type"
          data={studentData}
        />
        <DonutChart
          title="Collaboration Type"
          description="Domestic vs International collaborations"
          data={collabData}
        />
        <DonutChart
          title="Independent vs Institutional Research"
          description="Distribution of protocols by implementation type"
          data={implementationData}
        />
      </SimpleGrid>
    </Card>
  );
}
