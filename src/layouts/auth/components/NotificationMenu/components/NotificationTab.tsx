import { IListReponse } from '@/interface/api.interface';
import type { TNotification } from '@/validations/notification.validation';
import cax from '@libs/cax';
import {
  Center,
  Flex,
  Loader,
  rem,
  ScrollAreaAutosize,
  SegmentedControl,
  Stack,
  Text,
} from '@mantine/core';
import { useInfiniteQuery } from '@tanstack/react-query';
import queryGenerator from '@utils/queryGenerator';
import { useCallback, useMemo, useRef, useState } from 'react';
import NoNotificationComponent from './NoNotificationComponent';
import NotificationItem from './NotificationItem';

interface NotificationProps {
  setOpened: (value: boolean) => void;
}

const LIMIT = 7;

export const NotificationTab = ({ setOpened }: NotificationProps) => {
  // Detailed filters live on the full notifications page
  const [filters, setFilters] = useState({ is_read: '' });

  const {
    status,
    data,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: [
      'notifications',
      queryGenerator(filters, { withoutQuestionMark: true }),
    ],
    queryFn: async ({ pageParam = 0 }) => {
      return await cax()
        .get<IListReponse<TNotification>>(
          `/notifications?offset=${pageParam}&limit=${LIMIT}&${queryGenerator(filters, { withoutQuestionMark: true })}`,
        )
        ?.then((res) => res?.data?.data);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) => {
      const doesNextPageExist: boolean = !!lastPage?.next;
      return doesNextPageExist ? lastPageParam + LIMIT : undefined;
    },
  });

  // Get all notifications from pages
  const allNotifications = useMemo(() => {
    return data?.pages?.flatMap((page) => page.results) || [];
  }, [data?.pages]);

  const handleFilterChange = useCallback((value: string) => {
    setFilters({ is_read: value === 'unread' ? 'false' : '' });
  }, []);

  const scrollRef = useRef<HTMLDivElement>(null);
  const hasReachedBottomRef = useRef(false);
  const _handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const buffer = 5;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isAtBottom = distanceFromBottom <= buffer;

    if (isAtBottom && !hasReachedBottomRef.current) {
      hasReachedBottomRef.current = true;
      if (status !== 'pending' && hasNextPage && !isFetchingNextPage)
        fetchNextPage();
    }

    if (!isAtBottom && hasReachedBottomRef.current) {
      hasReachedBottomRef.current = false;
    }
  }, [hasNextPage, isFetchingNextPage, status]);

  const renderContent = () => {
    if (status === 'pending') {
      return (
        <Center h={rem(200)}>
          <Loader data-testid="loading-spinner" />
        </Center>
      );
    }

    if (status === 'error') {
      return (
        <Center h={rem(200)}>
          <Text c="red" size="sm">
            Failed to load notifications. Please try again.
          </Text>
        </Center>
      );
    }

    if (allNotifications.length === 0) {
      return <NoNotificationComponent />;
    }

    // Notifications list
    return (
      <Stack gap={rem(8)}>
        {allNotifications.map((notification, index) => (
          <NotificationItem
            key={notification?.id ?? index}
            notification={notification}
            index={index}
            setOpened={setOpened}
          />
        ))}
      </Stack>
    );
  };

  return (
    <Stack gap={rem(24)} className="overflow-hidden">
      <SegmentedControl
        defaultValue="all"
        size="xs"
        classNames={{
          root: `!rounded-[var(--mantine-radius-md)] !border-transparent gap-0`,
          indicator: '!rounded-[var(--mantine-radius-md)]',
          label: 'truncate p-1',
          innerLabel: 'p-1',
        }}
        data={[
          { label: 'All', value: 'all' },
          { label: 'Unread', value: 'unread' },
        ]}
        value={filters.is_read === 'false' ? 'unread' : 'all'}
        onChange={handleFilterChange}
      />

      <ScrollAreaAutosize
        mah={rem(500)}
        viewportRef={scrollRef}
        onScrollPositionChange={_handleScroll}
      >
        {renderContent()}

        {(isFetching || isFetchingNextPage) && allNotifications.length > 0 && (
          <Flex direction="row" justify="center" align="center" mt={rem(16)}>
            <Loader size="sm" />
          </Flex>
        )}
      </ScrollAreaAutosize>
    </Stack>
  );
};
