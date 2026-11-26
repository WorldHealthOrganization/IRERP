import { Grid, Paper, SimpleGrid, Skeleton, Stack } from '@mantine/core';

/** Loading state shaped like the detail page: header, facts, sections, links */
export default function DetailPageSkeleton() {
  return (
    <Paper bg="white" radius="lg" p={{ base: 'md', sm: 24 }}>
      <Stack gap="xl">
        <Stack gap="xs">
          <Skeleton h={20} w={260} radius="sm" />
          <Skeleton h={26} w="80%" radius="sm" />
          <Skeleton h={16} w="50%" radius="sm" />
        </Stack>
        <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }} spacing="sm">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} h={62} radius="md" />
          ))}
        </SimpleGrid>
        <Grid gutter="xl">
          <Grid.Col span={{ base: 12, md: 9 }}>
            <Stack gap={40}>
              {Array.from({ length: 3 }).map((_, index) => (
                <Stack key={index} gap="sm">
                  <Skeleton h={22} w={180} radius="sm" />
                  <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
                    <Skeleton h={44} radius="sm" />
                    <Skeleton h={44} radius="sm" />
                    <Skeleton h={44} radius="sm" />
                    <Skeleton h={44} radius="sm" />
                  </SimpleGrid>
                </Stack>
              ))}
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 3 }} visibleFrom="md">
            <Skeleton h={240} radius="md" />
          </Grid.Col>
        </Grid>
      </Stack>
    </Paper>
  );
}
