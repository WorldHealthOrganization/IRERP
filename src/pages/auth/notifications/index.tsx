import { IListReponse } from '@/interface/api.interface';
import NoNotificationComponent from '@/layouts/auth/components/NotificationMenu/components/NoNotificationComponent';
import NotificationItem from '@/layouts/auth/components/NotificationMenu/components/NotificationItem';
import type { TNotification } from '@/validations/notification.validation';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import {
  Button,
  Center,
  Container,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { IconChecks } from '@tabler/icons-react';
import { useInfiniteQuery } from '@tanstack/react-query';
import toastError from '@utils/toastError';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import NotificationFilters from './components/notificationFilters';
import NotificationTypeTabs from './components/notificationTypeTabs';
import {
  MARK_ALL_AS_READ_URL,
  NOTIFICATIONS_PAGE_LIMIT,
  NOTIFICATIONS_URL,
} from './notifications.constants';

/** Every notification of the logged-in user, with filters. */
export default function Notifications() {
  const [searchParams] = useSearchParams();
  const [markingAll, setMarkingAll] = useState(false);

  // Filters live in the URL; paging is handled by "Load more"
  const params = new URLSearchParams(searchParams);
  params.delete('offset');
  params.delete('limit');
  const query = params.toString();

  const { status, data, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useInfiniteQuery({
      queryKey: ['notifications', 'page', query],
      queryFn: async ({ pageParam = 0 }) =>
        cax()
          .get<IListReponse<TNotification>>(
            `${NOTIFICATIONS_URL}?offset=${pageParam}&limit=${NOTIFICATIONS_PAGE_LIMIT}${query ? `&${query}` : ''}`,
          )
          .then((res) => res?.data?.data),
      initialPageParam: 0,
      getNextPageParam: (lastPage, _pages, lastPageParam) =>
        lastPage?.next ? lastPageParam + NOTIFICATIONS_PAGE_LIMIT : undefined,
    });

  const notifications = data?.pages?.flatMap((page) => page.results) ?? [];
  const total = data?.pages?.[0]?.count ?? 0;
  // Across all of the user's notifications, not just the filtered ones
  const unreadCount = data?.pages?.[0]?.unread_count ?? 0;

  const markAllAsRead = async () => {
    setMarkingAll(true);
    try {
      await cax().post(MARK_ALL_AS_READ_URL);
      queryClient.refetchQueries({ queryKey: ['/notifications'] });
      queryClient.refetchQueries({ queryKey: ['/notifications/categories'] });
      queryClient.refetchQueries({ queryKey: ['notifications'] });
    } catch (error) {
      toastError(error as unknown as undefined);
    } finally {
      setMarkingAll(false);
    }
  };

  const renderContent = () => {
    if (status === 'pending') {
      return (
        <Center h={200}>
          <Loader data-testid="loading-spinner" />
        </Center>
      );
    }
    if (status === 'error') {
      return (
        <Center h={200}>
          <Text c="red" size="sm">
            Failed to load notifications. Please try again.
          </Text>
        </Center>
      );
    }
    if (notifications.length === 0) {
      return <NoNotificationComponent />;
    }
    return (
      <Stack gap="xs" data-testid="notifications-list">
        {notifications.map((notification, index) => (
          <NotificationItem
            key={notification?.id ?? index}
            notification={notification}
            index={index}
          />
        ))}
        {hasNextPage && (
          <Center>
            <Button
              variant="subtle"
              size="xs"
              loading={isFetchingNextPage}
              onClick={() => fetchNextPage()}
            >
              Load more
            </Button>
          </Center>
        )}
      </Stack>
    );
  };

  return (
    <Container
      size="xxxl"
      p={{ base: 'sm', sm: 'md' }}
      bg="white"
      c="dimmed"
      w="100%"
      style={{ borderRadius: 'var(--mantine-radius-md)' }}
      data-testid="notifications-page"
    >
      <Stack gap="md">
        <Group justify="space-between" align="flex-start">
          <Stack gap={2}>
            <Title order={6} c="black">
              Notifications
            </Title>
            <Text fz="caption_m" c="dimmed">
              {total} notification{total === 1 ? '' : 's'}
            </Text>
          </Stack>
          <Button
            variant="light"
            size="xs"
            leftSection={<IconChecks size={14} />}
            loading={markingAll}
            disabled={!unreadCount}
            onClick={markAllAsRead}
          >
            Mark all as read
          </Button>
        </Group>
        <NotificationFilters />
        <NotificationTypeTabs />
        {renderContent()}
      </Stack>
    </Container>
  );
}
