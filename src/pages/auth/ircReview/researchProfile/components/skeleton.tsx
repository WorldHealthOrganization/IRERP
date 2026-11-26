import { Grid, rem, Skeleton, Stack } from '@mantine/core';

export default function ResearchProfileSkeleton() {
  const SkeletonLine = ({ width = '100%', height = rem(62), ...props }) => (
    <Skeleton
      data-testid="research-skeleton-line"
      height={height}
      width={width}
      radius="lg"
      mt="sm"
      {...props}
    />
  );

  const SkeletonColumn = ({ count }: { count: number }) => (
    <Stack gap={rem(8)}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonLine key={i} />
      ))}
    </Stack>
  );

  return (
    <>
      <Grid mb={rem(32)}>
        <Grid.Col span={6}>
          <Stack gap="xs">
            <Skeleton
              data-testid="research-skeleton-line"
              height={rem(32)}
              width="80%"
              radius="sm"
            />
            <Skeleton
              data-testid="research-skeleton-line"
              height={rem(32)}
              width="30%"
              radius="sm"
            />
          </Stack>
        </Grid.Col>
        <Grid.Col span={6}>
          <Skeleton
            data-testid="research-skeleton-line"
            height={rem(62)}
            width="100%"
            radius="lg"
            mt="sm"
          />
        </Grid.Col>
      </Grid>
      <Grid>
        <Grid.Col span={6}>
          <Stack gap={rem(8)}>
            <Skeleton
              data-testid="research-skeleton-line"
              height={rem(32)}
              width="60%"
              radius="sm"
            />
            <Stack gap={rem(16)}>
              <SkeletonColumn count={4} />
            </Stack>
          </Stack>
        </Grid.Col>
        <Grid.Col span={6}>
          <Stack gap={rem(8)}>
            <Skeleton
              data-testid="research-skeleton-line"
              height={rem(32)}
              width="50%"
              radius="sm"
            />
            <Stack gap={rem(16)}>
              <SkeletonColumn count={4} />
            </Stack>
          </Stack>
        </Grid.Col>
      </Grid>
    </>
  );
}
