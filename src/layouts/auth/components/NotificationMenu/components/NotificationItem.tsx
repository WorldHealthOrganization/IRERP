import generateUrl from '@/layouts/auth/utils/generateUrl';
import type { TUrl } from '@/validations/notification.validation';
import { TNotification } from '@/validations/notification.validation';
import TextEllipsis from '@components/TextEllipsis';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import {
  Badge,
  Box,
  Card,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
import toastError from '@utils/toastError';
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  formatNotificationDate,
  getEventBadgeColor,
} from '../notification.utils';
import NotificationIcon from './NotificationIcon';

export default function NotificationItem({
  index,
  notification,
  setOpened,
}: {
  index: number;
  notification: TNotification;
  /** Closes the bell dropdown; not needed on the full notifications page */
  setOpened?: (value: boolean) => void;
}) {
  const navigate = useNavigate();
  const notificationId = notification?.id ?? String(index);
  const markNotificationAsRead = useCallback(
    async (notification: TNotification) => {
      if (!notification?.id || notification.is_read) return;

      try {
        await cax().post(`/notifications/${notification.id}/mark-as-read/`);
        // Unread badge, category counts, and every notification list
        queryClient.refetchQueries({ queryKey: ['/notifications'] });
        queryClient.refetchQueries({ queryKey: ['/notifications/categories'] });
        queryClient.refetchQueries({ queryKey: ['notifications'] });
      } catch (error) {
        toastError(error as unknown as undefined);
      }
    },
    [],
  );

  const handleMarkAsRead = useCallback(
    async (notification: TNotification) => {
      if (notification?.id && !notification.is_read) {
        await markNotificationAsRead(notification);
      }

      // if (notification.action_params) {
      //   setOpened(false);
      //   navigate(generateUrl(notification.action_params as TUrl));
      // }
    },
    [markNotificationAsRead],
  );

  return (
    <Card
      key={notificationId}
      data-testid={`notification-card-${notificationId}`}
      p={rem(16)}
      w="full"
      radius="xl"
      style={{
        backgroundColor: notification?.is_read
          ? 'transparent'
          : 'var(--mantine-color-gray-1)',
      }}
      className="cursor-pointer hover:bg-gray-50 transition-colors duration-200 border border-[var(--mantine-color-gray-2)] shadow-xs"
    >
      <Flex gap={rem(12)} justify="start" align="start" w="full">
        <ThemeIcon size={20} bg="transparent" c="orange.7" variant="light">
          <NotificationIcon icon={notification?.icon} />
        </ThemeIcon>

        <Stack gap={4} w="full" className="text-wrap">
          {!!notification?.event_label && (
            <Badge
              size="xs"
              variant="light"
              radius="sm"
              w="fit-content"
              color={getEventBadgeColor(
                notification.notification_type,
                notification.category,
              )}
              data-testid={`notification-event-${notificationId}`}
            >
              {notification.event_label}
            </Badge>
          )}
          <Box pos="relative">
            {!!notification?.created_at && (
              <Text
                size="caption_s"
                c="dimmed"
                fw={500}
                className="float-end mt-1"
              >
                {formatNotificationDate(notification.created_at)}
              </Text>
            )}
            <TextEllipsis fz="caption_l" fw={500}>
              {notification?.title}
            </TextEllipsis>
          </Box>
          <TextEllipsis lineClamp={2} size="caption_m" fw={400} c="dimmed">
            {notification?.message}
          </TextEllipsis>
          <Group p={0}>
            {notification?.action_params &&
              Object.keys(notification?.action_params).length > 0 && (
                <UnstyledButton
                  onClick={(e) => {
                    e.stopPropagation();
                    if (notification?.is_read === false) {
                      handleMarkAsRead(notification);
                    }
                    setOpened?.(false);
                    navigate(generateUrl(notification?.action_params as TUrl));
                  }}
                  size="xs"
                  td="underline"
                  c="blue.7"
                  fz="caption_m"
                  fw={500}
                  w="fit-content"
                >
                  {notification?.action_params?.action_title}
                </UnstyledButton>
              )}
            {notification?.is_read === false && (
              <UnstyledButton
                onClick={(e) => {
                  e.stopPropagation();
                  handleMarkAsRead(notification);
                }}
                size="xs"
                td="underline"
                c="blue.7"
                fz="caption_m"
                fw={500}
                w="fit-content"
              >
                Mark as Read
              </UnstyledButton>
            )}
          </Group>
        </Stack>
      </Flex>
    </Card>
  );
}
