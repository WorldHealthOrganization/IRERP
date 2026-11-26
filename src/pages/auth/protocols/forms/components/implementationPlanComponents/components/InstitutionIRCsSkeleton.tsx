import { Card, Group, rem, Skeleton, Stack } from '@mantine/core';

export function InstitutionIRCsSkeleton() {
  return (
    <>
      <Group gap={4} mb="4">
        <Skeleton height={16} width={200} radius="sm" />
        <Skeleton height={20} width={30} radius="sm" />
        <Skeleton height={16} width={16} circle />
      </Group>

      <Card bg="gray.3" w="full" radius="md">
        <Stack gap="sm" w="full">
          {[...Array(3)].map((_, i) => (
            <Group justify="space-between" w="full" key={i}>
              <Group gap={rem(8)}>
                <Skeleton height={16} width={16} circle />
                <Skeleton height={14} width={150} radius="sm" />
              </Group>
              <Skeleton height={18} width={60} radius="sm" />
            </Group>
          ))}
        </Stack>
      </Card>
    </>
  );
}
