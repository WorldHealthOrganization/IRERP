import { Card, Group, Skeleton, Stack, Text } from '@mantine/core';
import { IconCalendar, IconChevronDown } from '@tabler/icons-react';

export default function ReviewerProfileWrapperSkeleton() {
  return (
    <Card shadow="xs" radius="xl" withBorder className="border border-gray-200">
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start">
          <Group gap="sm">
            <Skeleton height={40} circle />
            <Stack gap={2}>
              <Skeleton height={12} width={100} />
              <Skeleton height={10} width={140} />
            </Stack>
          </Group>
          <Skeleton height={28} width={80} radius="sm" />
        </Group>

        <Group justify="space-between">
          <Text
            fz="caption_l"
            fw={500}
            c="blue"
            className="flex gap-x-2 items-center"
          >
            <Skeleton height={12} width={120} />
            <IconChevronDown color="gray" size="16px" />
          </Text>
          <Group gap={4} className="flex flex-row items-center">
            <IconCalendar color="gray" size={16} />
            <Skeleton height={12} width={100} />
          </Group>
        </Group>

        <Stack gap="xs">
          <Skeleton height={10} width="80%" />
          <Skeleton height={10} width="70%" />
          <Skeleton height={10} width="60%" />
        </Stack>
      </Stack>
    </Card>
  );
}
