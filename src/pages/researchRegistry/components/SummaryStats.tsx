import { IResponse } from '@/interface/api.interface';
import useFetch from '@hooks/useFetch';
import {
  Card,
  Group,
  rem,
  SimpleGrid,
  Skeleton,
  Text,
  ThemeIcon,
} from '@mantine/core';
import {
  IconBuilding,
  IconCircleCheck,
  IconClipboardCheck,
  IconClock,
  IconMicroscope,
  IconStethoscope,
} from '@tabler/icons-react';

interface RegistryStats {
  total_approved: number;
  total_observational: number;
  total_interventional_non_clinical_trial: number;
  total_clinical_trials: number;
  total_ongoing: number;
  total_completed: number;
}

const statConfig = [
  {
    key: 'total_approved' as const,
    label: 'Total Approved Research',
    icon: IconClipboardCheck,
    color: 'blue',
  },
  {
    key: 'total_observational' as const,
    label: 'Observational Research',
    icon: IconMicroscope,
    color: 'teal',
  },
  {
    key: 'total_interventional_non_clinical_trial' as const,
    label: 'Interventional (Non-Clinical)',
    icon: IconStethoscope,
    color: 'violet',
  },
  {
    key: 'total_clinical_trials' as const,
    label: 'Clinical Trials',
    icon: IconBuilding,
    color: 'orange',
  },
  {
    key: 'total_ongoing' as const,
    label: 'Ongoing Research',
    icon: IconClock,
    color: 'cyan',
  },
  {
    key: 'total_completed' as const,
    label: 'Completed Research',
    icon: IconCircleCheck,
    color: 'green',
  },
];

export default function SummaryStats({
  searchParams,
}: {
  searchParams: string;
}) {
  const { data, isLoading } = useFetch<'get', IResponse<RegistryStats>>(
    '/protocols/about/public/stats',
    'get',
    { noAuth: true },
    searchParams,
  );

  const stats = data?.data;

  if (isLoading) {
    return (
      <SimpleGrid cols={{ base: 2, md: 3 }} mb="md" spacing={rem(16)}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} withBorder p={rem(16)} radius="md">
            <Skeleton height={52} />
          </Card>
        ))}
      </SimpleGrid>
    );
  }

  if (!stats) return null;

  return (
    <SimpleGrid cols={{ base: 3, md: 4 }} mb="md" spacing={rem(16)}>
      {statConfig.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.key} withBorder p={rem(16)} radius="md">
            <Group justify="space-between" align="flex-start" mb={rem(8)}>
              <Text fz="caption_l" fw={500} c="dimmed">
                {stat.label}
              </Text>
              <ThemeIcon
                variant="light"
                size="lg"
                radius="md"
                color={stat.color}
              >
                <Icon size={20} />
              </ThemeIcon>
            </Group>
            <Text fz="h6" fw={600}>
              {stats[stat.key]}
            </Text>
          </Card>
        );
      })}
    </SimpleGrid>
  );
}
