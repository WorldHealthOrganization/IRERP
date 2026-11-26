import { Box, Flex, Group, rem, Skeleton, Stack } from '@mantine/core';

const PostSkeletonLoader = () => {
  return (
    <Box miw={1000} mt={rem(32)} data-testid="post-skeleton-wrapper">
      <Flex gap={32} align="flex-start" justify="center">
        {/* Date Section */}
        <Group gap={0} fz="caption_l" fw={500} c="dimmed" pt={rem(3)}>
          <Skeleton h={rem(20)} w={rem(90)} data-testid="skeleton-date" />
        </Group>

        {/* Content Section */}
        <Stack gap={rem(8)} w={800}>
          {/* Title and Tag */}
          <Group gap={10}>
            <Skeleton h={rem(20)} w={rem(400)} data-testid="skeleton-title" />
            <Skeleton h={rem(20)} w={rem(100)} data-testid="skeleton-tag" />
          </Group>

          {/* User Info */}
          <Group gap={rem(8)} align="center">
            <Skeleton
              circle={true}
              h={rem(30)}
              w={rem(30)}
              data-testid="skeleton-avatar"
            />

            <Skeleton
              h={rem(20)}
              w={rem(100)}
              data-testid="skeleton-username"
            />
          </Group>

          {/* Content Preview */}
          <Skeleton h={rem(10)} w={rem(400)} data-testid="skeleton-content1" />
          <Skeleton h={rem(10)} w={rem(400)} data-testid="skeleton-content2" />
          <Skeleton h={rem(10)} w={rem(400)} data-testid="skeleton-content3" />
          <Skeleton h={rem(10)} w={rem(400)} data-testid="skeleton-content4" />
          <Skeleton h={rem(10)} w={rem(400)} data-testid="skeleton-content5" />

          {/* Read More Section */}
          <Group gap={rem(8)}>
            <Skeleton
              h={rem(20)}
              w={rem(100)}
              data-testid="skeleton-readmore"
            />
          </Group>
        </Stack>
      </Flex>
    </Box>
  );
};

export default PostSkeletonLoader;
