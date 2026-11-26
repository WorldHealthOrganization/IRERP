import { Card, Flex, Grid, rem, Skeleton, Stack } from '@mantine/core';

export default function RegistryIrcDetailsModalSkeleton() {
  return (
    <Stack gap={rem(24)}>
      <Stack gap={rem(8)}>
        <Skeleton
          data-testid="registry-skeleton"
          height={rem(25)}
          width="40%"
          radius={'md'}
        />
        <Skeleton
          data-testid="registry-skeleton"
          height={rem(15)}
          width="70%"
          radius={'md'}
        />
      </Stack>
      <Grid>
        <Grid.Col span={4}>
          <Stack gap={rem(6)}>
            <Skeleton
              data-testid="registry-skeleton"
              height={rem(20)}
              width="60%"
              radius="sm"
            />
            <Skeleton
              data-testid="registry-skeleton"
              height={rem(15)}
              width="90%"
              radius="sm"
            />
          </Stack>
        </Grid.Col>
        <Grid.Col span={4}>
          <Stack gap={rem(6)}>
            <Skeleton
              data-testid="registry-skeleton"
              height={rem(20)}
              width="65%"
              radius="sm"
            />
            <Skeleton
              data-testid="registry-skeleton"
              height={rem(15)}
              width="100%"
              radius="sm"
            />
          </Stack>
        </Grid.Col>
        <Grid.Col span={4}>
          <Stack gap={rem(6)}>
            <Skeleton
              data-testid="registry-skeleton"
              height={rem(20)}
              width="65%"
              radius="sm"
            />
            <Skeleton
              data-testid="registry-skeleton"
              height={rem(15)}
              width="85%"
              radius="sm"
            />
          </Stack>
        </Grid.Col>
      </Grid>
      <Stack gap={rem(8)}>
        <Skeleton
          data-testid="registry-skeleton"
          height={rem(25)}
          width="35%"
          radius={'md'}
        />
        <Skeleton
          data-testid="registry-skeleton"
          height={rem(15)}
          width="70%"
          radius={'md'}
        />
      </Stack>
      <Stack gap={rem(8)}>
        <Skeleton
          data-testid="registry-skeleton"
          height={rem(25)}
          width="60%"
          radius={'md'}
        />
        <Skeleton
          data-testid="registry-skeleton"
          height={rem(15)}
          width="80%"
          radius={'md'}
        />
      </Stack>
      <Stack gap={rem(8)}>
        <Skeleton
          data-testid="registry-skeleton"
          height={rem(25)}
          width="40%"
          radius={'md'}
        />
        <Skeleton
          data-testid="registry-skeleton"
          height={rem(15)}
          width="70%"
          radius={'md'}
        />
      </Stack>
      <Grid>
        <Grid.Col span={6}>
          <Stack gap={rem(6)}>
            <Skeleton
              data-testid="registry-skeleton"
              height={rem(20)}
              width="60%"
              radius="sm"
            />
            <Skeleton
              data-testid="registry-skeleton"
              height={rem(15)}
              width="90%"
              radius="sm"
            />
          </Stack>
        </Grid.Col>
        <Grid.Col span={6}>
          <Stack gap={rem(6)}>
            <Skeleton
              data-testid="registry-skeleton"
              height={rem(20)}
              width="65%"
              radius="sm"
            />
            <Skeleton
              data-testid="registry-skeleton"
              height={rem(15)}
              width="100%"
              radius="sm"
            />
          </Stack>
        </Grid.Col>
      </Grid>
      <Card radius={'xl'} withBorder>
        <Flex gap={rem(8)} flex={1} wrap={'wrap'} align="center">
          <Skeleton
            data-testid="registry-skeleton"
            height={rem(25)}
            width="35%"
            radius={'md'}
          />
          <Skeleton
            data-testid="registry-skeleton"
            height={rem(25)}
            width="25%"
            radius={'md'}
          />
          <Skeleton
            data-testid="registry-skeleton"
            height={rem(25)}
            width="35%"
            radius={'md'}
          />
          <Skeleton
            data-testid="registry-skeleton"
            height={rem(25)}
            width="20%"
            radius={'md'}
          />
          <Skeleton
            data-testid="registry-skeleton"
            height={rem(25)}
            width="25%"
            radius={'md'}
          />
          <Skeleton
            data-testid="registry-skeleton"
            height={rem(25)}
            width="50%"
            radius={'md'}
          />
          <Skeleton
            data-testid="registry-skeleton"
            height={rem(25)}
            width="25%"
            radius={'md'}
          />
          <Skeleton
            data-testid="registry-skeleton"
            height={rem(25)}
            width="45%"
            radius={'md'}
          />
          <Skeleton
            data-testid="registry-skeleton"
            height={rem(25)}
            width="15%"
            radius={'md'}
          />
        </Flex>
      </Card>
    </Stack>
  );
}
