import ExpandableText from '@components/ExpandableText/expandableText';
import Table from '@components/Table';
import {
  Badge,
  Box,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Paper,
  ScrollArea,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import useReportIrcAdmin from '@pages/auth/reportsAndAnalytics/hooks/useReportIrcAdmin';
import { IconEye } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { useMemo, useRef } from 'react';
import {
  IrcMemberItem,
  useIrcMembersInfiniteReport,
} from '../../../hooks/useIrcPerformanceReport';
import { openIrcDetailModal } from '../modals/handleIrcDetailModal';

const columnHelper = createColumnHelper<IrcMemberItem>();

const columns = [
  columnHelper.accessor('irc_name', {
    header: 'IRC Name',
    cell: (info) => (
      <ExpandableText characterLimit={55} width={240} text={info.getValue()} />
    ),
  }),
  columnHelper.accessor('chairman', {
    header: 'Chair',
    meta: {
      align: 'center',
    },
    cell: (info) => (
      <Badge circle color="purple.1" c="purple.8" size="lg">
        {info.getValue()}
      </Badge>
    ),
  }),
  columnHelper.accessor('admin', {
    header: 'Admins',
    meta: {
      align: 'center',
    },
    cell: (info) => (
      <Badge circle color="blue.1" c="blue.8" size="lg">
        {info.getValue()}
      </Badge>
    ),
  }),
  columnHelper.accessor('secretary', {
    header: 'Secretaries',
    meta: {
      align: 'center',
    },
    cell: (info) => (
      <Badge circle color="green.1" c="green.8" size="lg">
        {info.getValue()}
      </Badge>
    ),
  }),
  columnHelper.accessor('secretary_admin', {
    header: 'Admin-Secretaries',
    meta: {
      align: 'center',
    },
    cell: (info) => (
      <Badge circle color="orange.1" c="orange.8" size="lg">
        {info.getValue()}
      </Badge>
    ),
  }),
  columnHelper.accessor('member', {
    header: 'Members',
    meta: {
      align: 'center',
    },
    cell: (info) => (
      <Badge circle color="gray.2" c="gray.8" size="lg">
        {info.getValue()}
      </Badge>
    ),
  }),
  columnHelper.accessor('total_active_members', {
    id: 'total',
    header: 'Total',
    meta: {
      align: 'center',
    },
    cell: (info) => {
      return (
        <Badge circle color="dark.6" c="white" size="lg">
          {info.getValue()}
        </Badge>
      );
    },
  }),
  columnHelper.display({
    id: 'action',
    header: 'Action',
    meta: {
      align: 'center',
    },
    cell: ({ row }) => (
      <Button
        variant="subtle"
        color="dark"
        leftSection={<IconEye size={16} />}
        size="xs"
        onClick={() => openIrcDetailModal(row.original.id)}
      >
        View
      </Button>
    ),
  }),
];

function IrcAdminMemberSummary({ data }: { data: IrcMemberItem }) {
  const roleCards = [
    { label: 'Chair', value: data.chairman },
    { label: 'Admins', value: data.admin },
    { label: 'Secretaries', value: data.secretary },
    { label: 'Admin-Secretaries', value: data.secretary_admin },
    { label: 'Members', value: data.member },
    { label: 'Total Active', value: data.total_active_members },
  ];

  return (
    <Stack gap="md" align="center">
      <SimpleGrid cols={{ base: 2, sm: 3, md: 6 }} spacing="md" w="100%">
        {roleCards.map((card) => (
          <Paper key={card.label} p="md" radius="md" withBorder ta="center">
            <Text fw={700} size="xl">
              {card.value}
            </Text>
            <Text c="dimmed" size="sm">
              {card.label}
            </Text>
          </Paper>
        ))}
      </SimpleGrid>
    </Stack>
  );
}

export default function IrcMembersTable({ query }: { query: string }) {
  const { isIrcAdmin, ircId } = useReportIrcAdmin();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useIrcMembersInfiniteReport({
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
        <Group justify="space-between" mb="md">
          <Box>
            <Title order={6}>IRC Composition</Title>
            <Text c="dimmed" size="sm">
              Member roles and active counts
            </Text>
          </Box>
          <Button
            variant="subtle"
            color="dark"
            leftSection={<IconEye size={16} />}
            size="xs"
            onClick={() => openIrcDetailModal(ircId as ID)}
          >
            View Quick Details
          </Button>
        </Group>
        {isLoading ? (
          <Center h={200}>
            <Loader />
          </Center>
        ) : flatData[0] ? (
          <IrcAdminMemberSummary data={flatData[0]} />
        ) : null}
      </Card>
    );
  }

  return (
    <Card shadow="sm" radius="md" p="md">
      <Title order={6} mb={4}>
        All IRC Compositions
      </Title>
      <Box pos="relative" h={400}>
        <ScrollArea
          h={400}
          onScrollPositionChange={onScrollPositionChange}
          viewportRef={viewportRef}
        >
          <Table<IrcMemberItem>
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
