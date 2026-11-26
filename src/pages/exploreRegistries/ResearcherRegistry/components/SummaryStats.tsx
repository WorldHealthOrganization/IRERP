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
  IconGlobe,
  IconMapPins,
  IconSchool,
  IconUser,
} from '@tabler/icons-react';

interface ResearcherStats {
  total_student_researchers: number;
  total_non_student_researchers: number;
  total_national_researchers: number;
  total_non_national_researchers: number;
}

const statConfig = [
  {
    key: 'total_student_researchers' as const,
    label: 'Total Student Researchers',
    icon: IconSchool,
    color: 'blue',
  },
  {
    key: 'total_non_student_researchers' as const,
    label: 'Total Non-Student Researchers',
    icon: IconUser,
    color: 'teal',
  },
  {
    key: 'total_national_researchers' as const,
    label: 'Total National Researchers',
    icon: IconMapPins,
    color: 'violet',
  },
  {
    key: 'total_non_national_researchers' as const,
    label: 'Total Non-National Researchers',
    icon: IconGlobe,
    color: 'orange',
  },
];

export default function SummaryStats() {
  const { data, isLoading } = useFetch<'get', IResponse<ResearcherStats>>(
    '/profiles/public/stats',
    'get',
    { noAuth: true },
  );

  const stats = data?.data;

  if (isLoading) {
    return (
      <SimpleGrid cols={{ base: 2, md: 4 }} mb="md" spacing={rem(16)}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} withBorder p={rem(16)} radius="md">
            <Skeleton height={52} />
          </Card>
        ))}
      </SimpleGrid>
    );
  }

  if (!stats) return null;

  return (
    <SimpleGrid cols={{ base: 2, md: 4 }} mb="md" spacing={rem(16)}>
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
