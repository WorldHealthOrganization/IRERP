import Table from '@components/Table';
import { Box, Text, Title } from '@mantine/core';
import useResearchAreaReport, {
  type ResearchAreaBarCell,
} from '@pages/auth/reportsAndAnalytics/hooks/useResearchAreaReport';
import { createColumnHelper } from '@tanstack/react-table';

const colHelper = createColumnHelper<ResearchAreaBarCell>();

const columns = [
  colHelper.accessor('name', {
    header: 'Name',
    cell: (info) => info.getValue(),
  }),
  colHelper.accessor('value', {
    header: 'Value',
    cell: (info) => info.getValue(),
  }),
];

export default function ResearchAreaTable({ query }: { query?: string }) {
  const researchAreaReport = useResearchAreaReport({ query });
  const data = researchAreaReport?.data?.data?.data || [];

  return (
    <Box p="md">
      <Title order={6} mb="xs">
        Research Area Distribution Table
      </Title>
      <Text c="dimmed" size="sm" mb="md">
        Studies by research area
      </Text>
      <Table columns={columns} data={data} />
    </Box>
  );
}
