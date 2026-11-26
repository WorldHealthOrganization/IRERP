import { rem, Skeleton, Stack } from '@mantine/core';

export default function IrcTabSkeleton() {
  return (
    <Stack h={rem(400)}>
      <Skeleton data-testid="skeleton-title" h={rem(40)} w="40%" radius="sm" />
      <Skeleton data-testid="skeleton-line-1" h={rem(12)} w="85%" radius="sm" />
      <Skeleton data-testid="skeleton-line-2" h={rem(12)} w="65%" radius="sm" />
      <Skeleton data-testid="skeleton-line-3" h={rem(12)} w="75%" radius="sm" />
      <Skeleton data-testid="skeleton-line-4" h={rem(12)} w="85%" radius="sm" />
    </Stack>
  );
}
