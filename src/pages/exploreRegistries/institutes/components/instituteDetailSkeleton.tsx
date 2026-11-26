import { Box, Grid, Group, Paper, rem, Skeleton, Stack } from '@mantine/core';

export default function InstituteDetailSkeleton() {
  return (
    <Box pb={rem(20)}>
      <Skeleton height={rem(32)} width={rem(200)} radius="md" mb={rem(16)} />

      <Paper bg="white" radius="lg" p="md" mb="md" withBorder>
        <Group justify="space-between" align="flex-start" mb={rem(12)}>
          <Group gap="sm" align="flex-start">
            <Skeleton height={rem(48)} width={rem(48)} radius="lg" />
            <Stack gap={rem(6)}>
              <Skeleton height={rem(22)} width={rem(260)} radius="sm" />
              <Skeleton height={rem(22)} width={rem(120)} radius="xl" />
              <Skeleton height={rem(14)} width={rem(200)} radius="sm" />
            </Stack>
          </Group>
          <Skeleton height={rem(18)} width={rem(160)} radius="sm" />
        </Group>

        <Grid gutter="xs" mt={rem(8)}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Grid.Col key={i} span={{ base: 6, md: 3 }}>
              <Skeleton height={rem(56)} radius="md" />
            </Grid.Col>
          ))}
        </Grid>
      </Paper>

      <Grid gutter="md">
        <Grid.Col span={12}>
          <Paper bg="white" radius="lg" p="md" withBorder>
            <Group gap="xs" mb="lg">
              <Skeleton height={rem(36)} width={rem(180)} radius="md" />
              <Skeleton height={rem(36)} width={rem(220)} radius="md" />
            </Group>

            <Stack gap="sm">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} height={rem(64)} radius="md" />
              ))}
              <Skeleton height={rem(64)} radius="md" />
              <Skeleton height={rem(64)} radius="md" />
            </Stack>
          </Paper>
        </Grid.Col>
      </Grid>
    </Box>
  );
}
