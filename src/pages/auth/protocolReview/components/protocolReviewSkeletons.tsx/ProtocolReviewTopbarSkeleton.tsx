import { Card, Flex, Group, rem, Skeleton, Stack } from '@mantine/core';

export default function ProtocolReviewTopbarSkeleton() {
  return (
    <Card
      w="full"
      p={rem(24)}
      radius="xxxl"
      shadow="lg"
      withBorder
      className="border border-gray-200"
    >
      <Group w="full" justify="space-between" align="flex-start">
        <Flex flex={1} gap={rem(6)} miw={0} direction="column" wrap="wrap">
          <Skeleton height={24} width="70%" radius="sm" />

          <Stack gap={rem(6)} w="fit-content" mt={rem(6)}>
            <Skeleton height={14} width={180} radius="sm" />
            <Skeleton height={14} width={240} radius="sm" />
            <Skeleton height={14} width={200} radius="sm" />
            <Skeleton height={14} width={260} radius="sm" />

            <Group gap={rem(10)} mt={rem(6)}>
              <Skeleton height={24} width={100} radius="xl" />
              <Skeleton height={24} width={120} radius="xl" />
              <Skeleton height={24} width={140} radius="xl" />
            </Group>
          </Stack>
        </Flex>

        <Skeleton height={36} width={136} radius="xl" />
      </Group>
    </Card>
  );
}
