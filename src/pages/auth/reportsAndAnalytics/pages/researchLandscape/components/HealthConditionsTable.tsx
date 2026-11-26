import Table from '@components/Table';
import { Box, Text, Title } from '@mantine/core';
import { createColumnHelper } from '@tanstack/react-table';
import { useMemo } from 'react';
import useHealthCondnStudiedReport, {
  HealthConditionStudiedReportItem,
} from '../../../hooks/useHealthCondnStudiedReport';

export default function HealthConditionsTable({ query }: { query: string }) {
  const healthConditionReport = useHealthCondnStudiedReport({ query });
  const reportData = healthConditionReport?.data?.data?.data;

  // Extend Health Condition Data with random trends for UI
  const healthData = useMemo(() => {
    // Sort by value desc
    return [...(reportData ?? [])]
      .sort((a, b) => b.value - a.value)
      .slice(0, 10)
      .map((item) => ({
        ...item,
      }));
  }, [reportData]);

  const columnHelper = createColumnHelper<HealthConditionStudiedReportItem>();

  const healthColumns = [
    columnHelper.accessor('name', {
      header: 'Health Condition',
      cell: (info) => (
        <Text fw={600} size="sm">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('value', {
      header: 'Studies',
      cell: (info) => <Text fw={500}>{info.getValue().toLocaleString()}</Text>,
    }),
  ];

  return (
    <Box p="md">
      <Title order={6} mb="xs">
        Health Conditions Studied
      </Title>
      <Text c="dimmed" size="sm" mb="md">
        Top health conditions by number of studies
      </Text>
      <Table
        data={healthData}
        columns={healthColumns}
        withTableBorder={false}
      />
    </Box>
  );
}
