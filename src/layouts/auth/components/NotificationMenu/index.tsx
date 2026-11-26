import { IListReponse } from '@/interface/api.interface';
import { TNotification } from '@/validations/notification.validation';
import useFetch from '@hooks/useFetch';
import { ActionIcon, Box, Menu, rem } from '@mantine/core';
import { IconBell } from '@tabler/icons-react';
import { useMemo, useState } from 'react';
import Notification from './components/Notification';

export default function NotificationMenu() {
  const [isOpened, setOpened] = useState(false);
  const notificationData = useFetch<'get', IListReponse<TNotification>>(
    '/notifications',
    'get',
    {
      refetchInterval: 30000,
    },
  );
  const unreadCount = (notificationData?.data as IListReponse<TNotification>)
    ?.data?.unread_count;
  const UnreadNotificationCount = useMemo(() => {
    return (
      <Box
        pos="absolute"
        top={rem(-4)}
        right={rem(-4)}
        miw={rem(20)}
        mih={rem(20)}
        px={rem(2)}
        bg="red.7"
        fz={rem(10)}
        fw={700}
        c={'white'}
        style={{
          borderRadius: '50%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        {unreadCount}
      </Box>
    );
  }, [unreadCount]);

  return (
    <Menu
      opened={isOpened}
      onOpen={() => setOpened(true)}
      onClose={() => setOpened(false)}
      width={rem(560)}
      shadow="xl"
      radius="xl"
      withinPortal
      styles={{
        dropdown: {
          position: 'fixed',
          top: rem(55),
        },
      }}
    >
      <Menu.Target>
        <Box pos="relative" w={rem(40)} h={rem(40)}>
          <ActionIcon
            radius="full"
            variant="light"
            c="gray.0"
            h={rem(40)}
            w={rem(40)}
            onClick={() => setOpened((prev) => !prev)}
          >
            <IconBell height={rem(20)} color="gray" />
          </ActionIcon>
          {UnreadNotificationCount}
        </Box>
      </Menu.Target>
      <Menu.Dropdown p={0} className="rounded-xl">
        <Notification setOpened={setOpened} />
      </Menu.Dropdown>
    </Menu>
  );
}
