import { Group, Paper, rem, Skeleton, Stack } from '@mantine/core';

interface CommentListSkeletonProps {
  count?: number;
}

export default function CommentListSkeleton({
  count = 2,
}: CommentListSkeletonProps) {
  return (
    <Paper
      withBorder
      radius="md"
      bg="orange.0"
      p="sm"
      styles={(theme) => ({
        root: {
          borderColor: theme.colors.orange[7],
        },
      })}
    >
      <Stack>
        {Array.from({ length: count }).map((_, i) => (
          <Stack key={i} gap={rem(12)}>
            <Skeleton height={12} width="30%" radius="sm" />

            <Stack gap={rem(8)}>
              {Array.from({ length: 2 }).map((_, j) => (
                <Paper key={j} bg="white" shadow="none" radius="lg" p={rem(16)}>
                  <Stack gap="sm">
                    <Group justify="space-between" align="center">
                      <Group gap="sm" align="center">
                        <Skeleton height={12} width={100} radius="sm" />
                        <Skeleton height={12} width={60} radius="sm" />
                      </Group>
                      <Skeleton height={24} width={24} circle />
                    </Group>

                    <Skeleton height={10} width="90%" radius="sm" />
                    <Skeleton height={10} width="80%" radius="sm" />
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}
