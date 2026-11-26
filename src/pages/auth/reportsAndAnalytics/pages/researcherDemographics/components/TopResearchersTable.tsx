import Table from '@components/Table';
import {
  Box,
  Card,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { IconInbox } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import {
  ResearcherItem,
  useTopResearchersReport,
} from '../../../hooks/useResearcherDemographicsReport';

export default function TopResearchersTable({ query }: { query: string }) {
  const researchersReport = useTopResearchersReport({ query });
  const nationalResearchers = researchersReport?.data?.data?.national || [];
  const internationalResearchers =
    researchersReport?.data?.data?.international || [];

  const columnHelper = createColumnHelper<ResearcherItem>();

  const columns = [
    columnHelper.accessor('name', {
      header: 'Researcher Name',
      cell: (info) => (
        <Text fw={500} size="caption_l">
          {info.getValue() ? info.getValue() : '-'}
        </Text>
      ),
    }),
    columnHelper.accessor('count', {
      header: 'Research Count',
      cell: (info) => (
        <Text fw={500} size="caption_l">
          {info.getValue() ? info.getValue() : '-'}
        </Text>
      ),
    }),
  ];

  return (
    <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl">
      <Card shadow="sm" radius="md" p="md">
        <Title order={6} mb="xs">
          Top 10 National Researchers
        </Title>
        <Text c="dimmed" size="sm" mb="md">
          Researchers with the highest number of research protocols (National)
        </Text>
        <Box>
          <Table
            data={nationalResearchers}
            columns={columns}
            withTableBorder={false}
            noData={<NoData />}
          />
        </Box>
      </Card>

      <Card shadow="sm" radius="md" p="md">
        <Title order={6} mb="xs">
          Top 10 International Researchers
        </Title>
        <Text c="dimmed" size="sm" mb="md">
          Researchers with the highest number of research protocols
          (International)
        </Text>
        <Box>
          <Table
            data={internationalResearchers}
            columns={columns}
            withTableBorder={false}
            noData={<NoData />}
          />
        </Box>
      </Card>
    </SimpleGrid>
  );
}

function NoData() {
  return (
    <Stack align="center" gap="xs" py="xl">
      <ThemeIcon
        variant="light"
        size={48}
        radius="xl"
        color="gray"
        style={{ backgroundColor: 'var(--mantine-color-gray-0)' }}
      >
        <IconInbox size={24} stroke={1.5} color="var(--mantine-color-gray-4)" />
      </ThemeIcon>
      <Stack gap={0} align="center">
        <Text fw={500} size="sm" c="gray.7">
          No Researcher Data Found
        </Text>
        <Text size="xs" c="dimmed" ta="center">
          There are currently no records for this researcher category.
        </Text>
      </Stack>
    </Stack>
  );
}
