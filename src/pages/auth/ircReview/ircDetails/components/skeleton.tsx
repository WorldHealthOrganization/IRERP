import { Grid, rem, Skeleton, Stack } from '@mantine/core';

const SkeletonLine = ({ width = '100%', height = rem(62), ...props }) => (
  <Skeleton height={height} width={width} radius="lg" mt="sm" {...props} />
);

const SkeletonColumn = ({
  count,
  testId,
}: {
  count: number;
  testId?: string;
}) => (
  <Stack gap={rem(8)} data-testid={testId || 'skeleton-column'}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonLine key={i} />
    ))}
  </Stack>
);

export default function DetailSkeleton() {
  return (
    <Stack gap={rem(28)} data-testid="detail-skeleton">
      <Stack gap={rem(0)}>
        <Skeleton
          height={rem(32)}
          width="30%"
          radius="sm"
          data-testid="section-1-header"
        />
        <Grid data-testid="section-1-grid">
          <Grid.Col span={4}>
            <SkeletonColumn count={2} testId="first-col-1" />
          </Grid.Col>
          <Grid.Col span={4}>
            <SkeletonColumn count={3} testId="first-col-2" />
          </Grid.Col>
          <Grid.Col span={4}>
            <SkeletonLine data-testid="first-col-3" />
          </Grid.Col>
        </Grid>
      </Stack>

      <Skeleton height={rem(1)} width="100%" data-testid="divider-1" />

      <Stack gap={rem(0)}>
        <Skeleton
          height={rem(32)}
          width="30%"
          radius="sm"
          data-testid="section-2-header"
        />
        <Grid data-testid="section-2-grid">
          <Grid.Col span={4}>
            <SkeletonColumn count={3} testId="second-col-1" />
          </Grid.Col>
          <Grid.Col span={4}>
            <SkeletonColumn count={3} testId="second-col-2" />
          </Grid.Col>
          <Grid.Col span={4}>
            <SkeletonColumn count={3} testId="second-col-3" />
          </Grid.Col>
        </Grid>
      </Stack>

      <Skeleton height={rem(1)} width="100%" data-testid="divider-2" />

      <Grid data-testid="final-grid">
        <Grid.Col span={6}>
          <Skeleton height={rem(32)} width="45%" radius="sm" />
          <Skeleton
            height={rem(262)}
            width="100%"
            mt="sm"
            radius="lg"
            data-testid="large-skeleton-1"
          />
        </Grid.Col>
        <Grid.Col span={6}>
          <Skeleton height={rem(32)} width="40%" radius="sm" />
          <Skeleton
            height={rem(262)}
            width="100%"
            mt="sm"
            radius="lg"
            data-testid="large-skeleton-2"
          />
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
