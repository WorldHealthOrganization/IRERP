import {
  AppShell,
  Divider,
  Flex,
  Group,
  rem,
  Skeleton,
  Stack,
} from '@mantine/core';

export default function SidebarSkeleton() {
  return (
    <AppShell.Navbar bg="gray.0" p="sm" className="overflow-y-auto">
      <Stack gap={16} data-testid="sidebar-skeleton">
        <Stack px={rem(12)} gap={0}>
          <Skeleton height={20} width="50%" mb={8} />
          <Skeleton height={20} width="70%" />
        </Stack>

        <Stack gap={0}>
          <Skeleton height={40} width="100%" mb={4} />
          <Skeleton height={40} width="100%" />
        </Stack>

        <Group my="sm">
          <Divider style={{ flex: 1 }} />
          <Skeleton height={16} width={60} />
          <Divider style={{ flex: 1 }} />
        </Group>
        <Skeleton height={36} width="100%" />

        <Stack gap={16}>
          <Stack pl={rem(15)} gap={0}>
            <Skeleton height={16} width="30%" mb={6} />
          </Stack>
          {Array(2)
            .fill(0)
            .map((_, index) => (
              <Stack key={index} gap={rem(0)}>
                <Flex
                  justify="center"
                  gap={rem(8)}
                  pl={rem(15)}
                  align="center"
                  py={rem(4)}
                >
                  <Skeleton height={16} width="40%" />
                  <Skeleton height={20} width={60} />
                  <Divider style={{ flex: 1 }} />
                </Flex>
                <Skeleton height={40} width="100%" mb={4} />
                <Skeleton height={40} width="100%" mb={4} />
                <Skeleton height={40} width="100%" mb={4} />
                <Skeleton height={40} width="100%" />
              </Stack>
            ))}
        </Stack>
      </Stack>
    </AppShell.Navbar>
  );
}
