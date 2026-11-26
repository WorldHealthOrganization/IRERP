import ExpandableText from '@components/ExpandableText/expandableText';
import Table from '@components/Table';
import { PieChart } from '@mantine/charts';
import {
  Box,
  Card,
  Center,
  Group,
  Loader,
  ScrollArea,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { EmptyChartState } from '@pages/auth/reportsAndAnalytics/components/EmptyChartState';
import useReportIrcAdmin from '@pages/auth/reportsAndAnalytics/hooks/useReportIrcAdmin';
import { createColumnHelper } from '@tanstack/react-table';
import { useMemo, useRef } from 'react';
import {
  IrcProtocolStatusItem,
  useIrcProtocolStatusInfiniteReport,
} from '../../../hooks/useIrcPerformanceReport';

const columnHelper = createColumnHelper<IrcProtocolStatusItem>();

const columns = [
  columnHelper.accessor('irc_name', {
    header: 'IRC Name',
    cell: (info) => (
      <ExpandableText characterLimit={55} width={240} text={info.getValue()} />
    ),
  }),
  columnHelper.accessor('submitted', {
    header: 'Submitted',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('under_review', {
    header: 'Under Review',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('approved', {
    header: 'Approved',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('rejected', {
    header: 'Rejected',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('completed', {
    header: 'Completed',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('avg_turnaround_time', {
    header: 'Avg Turnaround Time',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('ontime_final_report', {
    header: 'On Time Final Report',
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor('delayed_final_report', {
    header: 'Delayed Final Report',
    cell: (info) => info.getValue(),
  }),
];

const STATUS_COLORS = ['blue', 'yellow', 'green', 'red', 'gray'];
const TIMELINESS_COLORS = ['teal', 'red'];

function IrcAdminProtocolChart({
  data,
}: {
  data: IrcProtocolStatusItem | undefined;
}) {
  if (!data) return null;

  const statusChartData = [
    { name: 'Submitted', value: data.submitted, color: STATUS_COLORS[0] },
    { name: 'Under Review', value: data.under_review, color: STATUS_COLORS[1] },
    { name: 'Approved', value: data.approved, color: STATUS_COLORS[2] },
    { name: 'Rejected', value: data.rejected, color: STATUS_COLORS[3] },
    { name: 'Completed', value: data.completed, color: STATUS_COLORS[4] },
  ].filter((d) => d.value > 0);

  const timelinessChartData = [
    {
      name: 'On Time',
      value: data.ontime_final_report,
      color: TIMELINESS_COLORS[0],
    },
    {
      name: 'Delayed',
      value: data.delayed_final_report,
      color: TIMELINESS_COLORS[1],
    },
  ].filter((d) => d.value > 0);

  const hasStatusData = statusChartData.length > 0;
  const hasTimelinessData = timelinessChartData.length > 0;

  return (
    <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
      <Stack gap="md">
        <Box>
          <Title order={6}>Protocol Status</Title>
          <Text c="dimmed" size="sm">
            Submitted, under review, approved, rejected, and completed protocols
          </Text>
        </Box>
        {hasStatusData ? (
          <Stack align="center" justify="start" gap={0}>
            <Box style={{ width: '100%', maxWidth: 300, height: 300 }}>
              <PieChart
                data={statusChartData}
                withTooltip
                withLabels
                labelsType="percent"
                withLabelsLine={false}
                labelsPosition="inside"
                size={220}
              />
            </Box>
            <SimpleGrid cols={{ base: 2, md: 5 }} spacing="xs" w="100%">
              {statusChartData.map((d) => (
                <Stack key={d.name} align="center" gap={2}>
                  <Text fw={700} size="lg">
                    {d.value}
                  </Text>
                  <Group gap={4} justify="center">
                    <Box
                      w={8}
                      h={8}
                      style={{
                        borderRadius: '50%',
                        backgroundColor: d.color,
                      }}
                    />
                    <Text c="dimmed" size="xs" ta="center">
                      {d.name}
                    </Text>
                  </Group>
                </Stack>
              ))}
            </SimpleGrid>
          </Stack>
        ) : (
          <EmptyChartState message="No protocol data available" height={300} />
        )}
      </Stack>

      <Stack gap="md">
        <Box>
          <Title order={6}>Final Report Submission</Title>
          <Text c="dimmed" size="sm">
            On-time vs delayed final report submissions
          </Text>
        </Box>
        {hasTimelinessData ? (
          <Stack align="center" gap="md">
            <Box style={{ width: '100%', maxWidth: 300, height: 300 }}>
              <PieChart
                data={timelinessChartData}
                withTooltip
                withLabels
                labelsType="percent"
                withLabelsLine={false}
                labelsPosition="inside"
                size={220}
              />
            </Box>
            <SimpleGrid cols={{ base: 2, md: 2 }} spacing="xs" w="100%">
              {timelinessChartData.map((d) => (
                <Stack key={d.name} align="center" gap={2}>
                  <Text fw={700} size="lg">
                    {d.value}
                  </Text>
                  <Group gap={4} justify="center">
                    <Box
                      w={8}
                      h={8}
                      style={{
                        borderRadius: '50%',
                        backgroundColor: d.color,
                      }}
                    />
                    <Text c="dimmed" size="xs" ta="center">
                      {d.name}
                    </Text>
                  </Group>
                </Stack>
              ))}
            </SimpleGrid>
          </Stack>
        ) : (
          <EmptyChartState
            message="No final report data available"
            height={300}
          />
        )}
      </Stack>
    </SimpleGrid>
  );
}

export default function ProtocolStatusChart({ query }: { query: string }) {
  const { isIrcAdmin } = useReportIrcAdmin();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useIrcProtocolStatusInfiniteReport({
      query,
    });

  const flatData = useMemo(
    () => data?.pages?.flatMap((page) => page.data.results) || [],
    [data],
  );

  const viewportRef = useRef<HTMLDivElement>(null);

  const onScrollPositionChange = () => {
    const viewport = viewportRef.current;
    if (
      viewport &&
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 50 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  };

  if (isIrcAdmin) {
    return (
      <Card shadow="sm" radius="md" p="md">
        {isLoading ? (
          <Center h={300}>
            <Loader />
          </Center>
        ) : (
          <IrcAdminProtocolChart data={flatData[0]} />
        )}
      </Card>
    );
  }

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        Protocol Status by IRC
      </Title>
      <Text c="dimmed" size="sm" mb="xl">
        Submitted, under review, approved, rejected, and completed protocols
      </Text>

      <Box pos="relative" h={400}>
        <ScrollArea
          h={400}
          onScrollPositionChange={onScrollPositionChange}
          viewportRef={viewportRef}
        >
          <Table<IrcProtocolStatusItem>
            data={flatData}
            columns={columns}
            loading={isLoading}
          />
          {isFetchingNextPage && (
            <Center py="sm">
              <Loader size="sm" />
            </Center>
          )}
        </ScrollArea>
      </Box>
    </Card>
  );
}
