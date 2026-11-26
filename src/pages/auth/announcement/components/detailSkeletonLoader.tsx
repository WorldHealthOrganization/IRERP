import { Box, Flex, Group, rem, Skeleton, Stack, Text } from '@mantine/core';

const DetailSkeletonLoader = () => {
  return (
    <>
      <Flex justify="space-between">
        <Skeleton h={rem(20)} w={rem(500)} />
      </Flex>

      <Flex justify={'center'}>
        <Box w={rem(768)} px={rem(16)}>
          <Stack gap={rem(16)}>
            <Group justify="flex-start" gap={rem(16)}>
              <Group gap={rem(8)} align="center" data-testid="title-skeleton">
                <Skeleton circle={true} h={rem(30)} w={rem(30)} />
                <Skeleton h={rem(20)} w={rem(100)} />
              </Group>
              <Text size="6px">○</Text>

              <Group gap={0} fz={'caption_l'} fw={500} c={'dimmed'}>
                <Skeleton h={rem(20)} w={rem(100)} />
              </Group>
              <Text size="6px">○</Text>

              <Skeleton h={rem(20)} w={rem(100)} />
            </Group>
            <Skeleton h={rem(1)} w={'full'} />

            <Skeleton h={rem(20)} w={'full'} />
            <Skeleton h={rem(20)} w={'full'} />
            <Skeleton h={rem(20)} w={'full'} />
            <Skeleton h={rem(10)} w={rem(400)} />
            <Skeleton h={rem(10)} w={rem(400)} />
            <Skeleton h={rem(10)} w={rem(400)} />
            <Skeleton h={rem(10)} w={rem(400)} />
            <Skeleton h={rem(10)} w={rem(400)} />

            <Flex gap={16} wrap="wrap" data-testid="content-skeleton">
              <Skeleton h={rem(200)} w={rem(200)} />
              <Skeleton h={rem(200)} w={rem(200)} />
              <Skeleton h={rem(200)} w={rem(200)} />
            </Flex>

            <Stack gap={8}>
              <Skeleton h={rem(20)} w={rem(100)} />
              <Skeleton h={rem(20)} w={rem(100)} />
            </Stack>
          </Stack>
        </Box>
      </Flex>
    </>
  );
};

export default DetailSkeletonLoader;
