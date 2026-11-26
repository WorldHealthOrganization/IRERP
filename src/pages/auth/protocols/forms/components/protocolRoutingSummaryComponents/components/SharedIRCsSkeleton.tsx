import { Box, Card, Group, rem, Skeleton } from '@mantine/core';

export function SharedIRCsSkeleton() {
  return (
    <Box mt={rem(16)} w="full">
      <Skeleton height={14} width={180} radius="sm" mb={4} />
      <Skeleton height={12} width={260} radius="sm" mb={8} />

      <Card mt={rem(8)} bg="gray.0" radius="xl" p={rem(16)} w="full">
        {[...Array(3)].map((_, i) => (
          <Group justify="space-between" key={i} w="full" mb={rem(8)}>
            <Group gap={rem(4)} align="center">
              <Skeleton height={16} width={16} circle />
              <Skeleton height={14} width={150} radius="sm" />
            </Group>

            <Skeleton height={18} width={80} radius="sm" />
          </Group>
        ))}
      </Card>
    </Box>
  );
}
