import {
  Avatar,
  Box,
  Group,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { IconBuildingBank, IconInbox, IconWorld } from '@tabler/icons-react';
import { useMemo } from 'react';
import {
  FunderItem,
  useTopFundersReport,
} from '../../../hooks/researchInvestmentReportQueries';

function formatCompactCurrency(amount: number): string {
  return `Rs ${new Intl.NumberFormat('en', {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function LeaderboardRow({
  rank,
  funder,
  maxShare,
}: {
  rank: number;
  funder: FunderItem;
  maxShare: number;
}) {
  const progressWidth = maxShare > 0 ? (funder.share / maxShare) * 100 : 0;

  return (
    <Paper
      p="sm"
      radius="md"
      withBorder
      style={{
        transition: 'background-color 150ms ease, box-shadow 150ms ease',
        cursor: 'default',
      }}
      className="funder-row"
    >
      <Group gap="sm" align="flex-start" wrap="nowrap">
        <Text
          fw={600}
          size="sm"
          c="dimmed"
          ta="center"
          style={{ minWidth: 20, paddingTop: 2 }}
        >
          {rank}
        </Text>

        <Avatar
          size="md"
          radius="xl"
          color="green"
          name={funder.name}
          styles={{ root: { flexShrink: 0 } }}
        />

        <Box style={{ flex: 1, minWidth: 0 }}>
          <Group
            justify="space-between"
            align="flex-start"
            gap="xs"
            wrap="nowrap"
          >
            <Text fw={500} size="sm" truncate style={{ flex: 1, minWidth: 0 }}>
              {funder.name || '-'}
            </Text>
            <Text
              fw={700}
              size="sm"
              style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
            >
              {formatCompactCurrency(funder.share)}
            </Text>
          </Group>

          <Text size="xs" c="dimmed" mt={2}>
            {funder.percentage?.toFixed(2)}% contribution · {funder.count}{' '}
            {funder.count === 1 ? 'protocol' : 'protocols'}
          </Text>

          <Box
            mt="xs"
            style={{
              height: 4,
              borderRadius: 2,
              backgroundColor: 'var(--mantine-color-gray-2)',
              overflow: 'hidden',
            }}
          >
            <Box
              style={{
                height: '100%',
                width: `${progressWidth}%`,
                borderRadius: 2,
                backgroundColor: 'var(--mantine-color-green-6)',
                transition: 'width 300ms ease',
              }}
            />
          </Box>
        </Box>
      </Group>
    </Paper>
  );
}

function SkeletonRow() {
  return (
    <Paper p="sm" radius="md" withBorder>
      <Group gap="sm" align="flex-start" wrap="nowrap">
        <Skeleton width={20} height={16} mt={2} />
        <Skeleton width={36} height={36} radius="xl" />
        <Box style={{ flex: 1 }}>
          <Group justify="space-between" wrap="nowrap">
            <Skeleton height={14} width="60%" />
            <Skeleton height={14} width={60} />
          </Group>
          <Skeleton height={10} width="40%" mt={6} />
          <Skeleton height={4} width="100%" mt={8} radius="xl" />
        </Box>
      </Group>
    </Paper>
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
          No Funder Data Found
        </Text>
        <Text size="xs" c="dimmed" ta="center">
          There are currently no records for this funding category.
        </Text>
      </Stack>
    </Stack>
  );
}

function FunderLeaderboardCard({
  title,
  icon: Icon,
  funders,
  isLoading,
}: {
  title: string;
  icon: typeof IconBuildingBank;
  funders: FunderItem[];
  isLoading: boolean;
}) {
  const sortedFunders = useMemo(
    () => [...funders].sort((a, b) => b.share - a.share).slice(0, 10),
    [funders],
  );

  const maxShare = useMemo(
    () => Math.max(...sortedFunders.map((f) => f.share), 0),
    [sortedFunders],
  );

  return (
    <Paper
      withBorder
      radius="lg"
      shadow="sm"
      p="md"
      style={{ overflow: 'hidden' }}
    >
      <Group gap="sm" mb="md" wrap="nowrap">
        <ThemeIcon variant="light" size="lg" radius="md" color="green">
          <Icon size={20} stroke={1.5} />
        </ThemeIcon>
        <Box>
          <Title order={6}>{title}</Title>
          <Text c="dimmed" size="xs">
            Ranked by total funding contribution
          </Text>
        </Box>
      </Group>

      <Stack gap="xs">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
        ) : sortedFunders.length === 0 ? (
          <NoData />
        ) : (
          sortedFunders.map((funder, index) => (
            <LeaderboardRow
              key={funder.name}
              rank={index + 1}
              funder={funder}
              maxShare={maxShare}
            />
          ))
        )}
      </Stack>
    </Paper>
  );
}

export default function TopFundersTable({ query }: { query: string }) {
  const fundersReport = useTopFundersReport({ query });
  const domesticData = fundersReport?.data?.data?.domestic || [];
  const internationalData = fundersReport?.data?.data?.international || [];
  const isLoading = fundersReport.isLoading;

  return (
    <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl">
      <FunderLeaderboardCard
        title="Top 10 Domestic Funders"
        icon={IconBuildingBank}
        funders={domesticData}
        isLoading={isLoading}
      />
      <FunderLeaderboardCard
        title="Top 10 International Funders"
        icon={IconWorld}
        funders={internationalData}
        isLoading={isLoading}
      />
    </SimpleGrid>
  );
}
