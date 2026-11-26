import { Flex, Paper, rem, Skeleton, Timeline } from '@mantine/core';
import { IconPointFilled } from '@tabler/icons-react';

export default function ActivitySkeleton() {
  return Array.from({ length: 5 })
    .fill(0)
    .map((_, i) => (
      <Timeline.Item
        key={i}
        bullet={<IconPointFilled color="blue" size={20} />}
        data-testid="timeline-item"
      >
        <Paper
          withBorder
          p="sm"
          className="rounded-tl-[14px] rounded-tr-[14px] rounded-br-[14px] rounded-bl-[0px]"
        >
          <Flex align="center" gap="sm">
            <Skeleton
              circle
              height={rem(32)}
              width={rem(32)}
              data-testid="skeleton"
            />
            <Skeleton height={rem(14)} data-testid="skeleton1" />
          </Flex>
          <Skeleton
            height={rem(18)}
            width="100%"
            mt={'sm'}
            data-testid="skeleton2"
          />
          <Skeleton
            height={rem(40)}
            width="100%"
            mt={'sm'}
            data-testid="skeleton3"
          />
          <Skeleton
            height={rem(18)}
            width="50%"
            mt={'sm'}
            data-testid="skeleton4"
          />
        </Paper>
      </Timeline.Item>
    ));
}
