import { Card, rem, Skeleton, Stack } from '@mantine/core';

const IrcApplicationActionSkeleton = () => {
  return (
    <>
      <Stack gap={rem(24)} data-testid="outer-stack">
        <Stack gap={rem(8)} data-testid="text-skeleton-stack">
          <Skeleton
            height={rem(24)}
            width="40%"
            radius="sm"
            data-testid="skeleton-text-1"
          />
          <Skeleton
            height={rem(12)}
            width="85%"
            radius="sm"
            data-testid="skeleton-text-2"
          />
          <Skeleton
            height={rem(12)}
            width="65%"
            radius="sm"
            data-testid="skeleton-text-3"
          />
        </Stack>
        <Card p={rem(0)} data-testid="card">
          <Skeleton
            radius={'xl'}
            p={rem(32)}
            height={rem(380)}
            width={'100%'}
            data-testid="skeleton-card"
          />
        </Card>
      </Stack>
    </>
  );
};

export default IrcApplicationActionSkeleton;
