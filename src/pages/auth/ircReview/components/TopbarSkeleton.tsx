import { Grid, Group, rem, Skeleton, Stack } from '@mantine/core';

const TopbarSkeleton = () => {
  return (
    <>
      <Stack gap={rem(24)}>
        <Grid p={'sm'}>
          <Grid.Col span={8}>
            <Stack gap={rem(6)}>
              <Skeleton height={rem(32)} width="70%" radius="sm" />
              <Skeleton height={rem(12)} width="40%" radius="sm" />
              <Skeleton height={rem(12)} width="35%" radius="sm" />
              <Skeleton height={rem(12)} width="42%" radius="sm" />
            </Stack>
          </Grid.Col>
          <Grid.Col span={4}>
            <Group gap={rem(8)}>
              <Skeleton height={rem(32)} width="35%" radius="sm" />
              <Skeleton height={rem(32)} width="60%" radius="sm" />
            </Group>
          </Grid.Col>
        </Grid>
        <Skeleton height={rem(56)} width="100%" radius="xl" mb={rem(8)} />
      </Stack>
    </>
  );
};

export default TopbarSkeleton;
