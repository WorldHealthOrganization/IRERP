import avatar from '@/assets/avatar.svg';
import { IListReponse } from '@/interface/api.interface';
import {
  AUTH_DASHBOARD,
  COMPLETE_PROFILE_ROUTE,
  GET_STARTED_ROUTE,
} from '@/route-names';
import { TNotification } from '@/validations/notification.validation';
import Translation from '@components/Translation';
import { useAppBrandingData } from '@hooks/useAppBrandingData';
import useFetch from '@hooks/useFetch';
import { useUserQuery } from '@hooks/useUserQuery';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Avatar,
  Box,
  Burger,
  Button,
  Container,
  Divider,
  Flex,
  Group,
  Image,
  Menu,
  rem,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import { useDisclosure, useLocalStorage, useMediaQuery } from '@mantine/hooks';
import { IconBell, IconLayoutDashboard } from '@tabler/icons-react';
import { isSomeNull } from '@utils/objectUtils';
import { createRoutePath } from '@utils/route.utils';
import { prettyJoin } from '@utils/stringUtils';
import { jwtDecode } from 'jwt-decode';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Notification from '../auth/components/NotificationMenu/components/Notification';

const GuestHeader = () => {
  const navigate = useNavigate();
  const userData = useUserQuery();
  const [isOpened, setOpened] = useState(false);
  const [opened, { toggle }] = useDisclosure();
  const theme = useMantineTheme();
  const { pathname } = useLocation();
  const isSm = useMediaQuery('(min-width: 764px)');
  const { brandingData, isLoading } = useAppBrandingData();
  const [token] = useLocalStorage({
    key: __APP__.tokenKey,
    defaultValue: '',
    serialize: (value: string) => value,
  });

  const notificationData = useFetch<'get', IListReponse<TNotification>>(
    '/notifications',
    'get',
    {
      refetchInterval: 30000,
      enabled: !!token,
    },
  );
  async function navigateToLogin() {
    if (token) {
      const decoded = jwtDecode(token);
      if (decoded && decoded?.exp && decoded?.exp > Date.now() / 1000) {
        const completionData = await queryClient.fetchQuery({
          queryKey: ['/profiles/completion-check/'],
          queryFn: () => cax().get('/profiles/completion-check/'),
        });
        if (isSomeNull(completionData?.data?.data)) {
          navigate(
            createRoutePath(
              {
                step: 'personal-information',
              },
              COMPLETE_PROFILE_ROUTE,
            ),
          );
        } else {
          navigate(AUTH_DASHBOARD);
        }
        return;
      }
    }
    navigate(GET_STARTED_ROUTE);
  }

  const hoverStyle =
    'text-white hover:bg-slate-200 hover:text-black px-3 py-1 rounded-md';

  const activeMenuStyle = '!text-black bg-slate-200 ';
  return (
    <Box
      bg="blue.13"
      pos="sticky"
      top={0}
      style={{
        zIndex: 100,
      }}
    >
      <Container size="xxl" py={rem(16)}>
        <Flex
          justify="space-between"
          align="center"
          gap={{ base: rem(8), sm: rem(16) }}
        >
          <Flex
            h={36}
            align="center"
            gap={{ base: rem(8), xs: rem(12), sm: rem(18), md: rem(32) }}
            style={{ flex: 1, minWidth: 0 }} // Prevent overflow
          >
            {!isSm && (
              <ThemeIcon
                p={{ base: 'sm', sm: 'lg' }}
                radius={theme.radius.lg}
                variant="subtle"
                style={{
                  border: '1px solid transparent',
                  borderColor: 'transparent',

                  outline: 'none',
                }}
                bg="none"
              >
                <Menu shadow="md" width={250}>
                  <Menu.Target>
                    <Burger
                      opened={opened}
                      onClick={toggle}
                      aria-label="Toggle navigation"
                      size="md"
                      color="gray.1"
                    />
                  </Menu.Target>

                  <Menu.Dropdown>
                    <Menu.Item>
                      <Button
                        size="compact-md"
                        variant="transparent"
                        component={Link}
                        to="/explore-registries/irc-registry"
                        fz="caption_l"
                        fw={500}
                        className="text-red-400 hover:bg-red-200 px-3 py-1 rounded-md"
                      >
                        Explore the Registries
                      </Button>
                      <Divider my="xs" />
                      <Button
                        size="compact-md"
                        variant="transparent"
                        component={Link}
                        to="/news-announcements"
                        c="dimmed"
                        fz="caption_l"
                        fw={500}
                      >
                        News & Announcements
                      </Button>
                      <Divider my="xs" />
                      <Button
                        size="compact-md"
                        variant="transparent"
                        component={Link}
                        to="/research-registry"
                        fz="caption_l"
                        fw={500}
                        c="dimmed"
                      >
                        Research Registry
                      </Button>
                      <Divider my="xs" />
                      <Button
                        size="compact-md"
                        variant="transparent"
                        component={Link}
                        to="/about"
                        fz="caption_l"
                        c="dimmed"
                        fw={500}
                      >
                        About Us
                      </Button>
                      <Divider my="xs" />
                      <Button
                        size="compact-md"
                        variant="transparent"
                        component={Link}
                        to="/faqs"
                        fz="caption_l"
                        fw={500}
                        c="dimmed"
                      >
                        FAQs
                      </Button>
                      <Divider my="xs" />
                      <Button
                        size="compact-md"
                        variant="transparent"
                        component={Link}
                        to="/contact-us"
                        fz="caption_l"
                        fw={500}
                        c="dimmed"
                      >
                        Contact Us
                      </Button>
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </ThemeIcon>
            )}
            {isLoading ? (
              <Group mb="md" gap={rem(8)} align="center" justify="center">
                <Skeleton circle height={48} width={48} />
                <Skeleton circle height={48} width={48} />
                <Skeleton visibleFrom="sm" width={rem(76)} height={rem(28)} />
              </Group>
            ) : (
              <Group
                gap={rem(8)}
                align="center"
                h={36}
                component={Link}
                // @ts-expect-error to props exist in Link *
                to="/"
                style={{ minWidth: 0 }} // Allow shrinking
              >
                <Image
                  src={brandingData?.logo_first}
                  alt="App first logo"
                  h={{ base: rem(28), md: rem(36) }}
                  style={{ flexShrink: 0 }}
                />
                {brandingData?.logo_second && (
                  <Image
                    src={brandingData.logo_second}
                    alt="App second logo"
                    h={{ base: rem(28), md: rem(36) }}
                    style={{ flexShrink: 0 }}
                  />
                )}
                <Stack gap={rem(0)} visibleFrom="lg" style={{ minWidth: 0 }}>
                  <Text fz="body_s" fw={500} c="white" truncate>
                    {brandingData?.portal_name}
                  </Text>
                  <Text fz="caption_m" fs="italic" c="white" truncate>
                    Integrated Research Ethics Review Platform
                  </Text>
                </Stack>
              </Group>
            )}
            {isSm && (
              <Group align="center" gap="0" style={{ flexWrap: 'wrap' }}>
                <Button
                  size="compact-md"
                  variant="transparent"
                  component={Link}
                  to="/about"
                  fz={{ base: 'caption_s', md: 'caption_l' }}
                  fw={500}
                  className={`${hoverStyle} ${
                    pathname === '/about' ? `${activeMenuStyle}` : ''
                  }`}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  About Us
                </Button>
                <Button
                  size="compact-md"
                  variant="transparent"
                  component={Link}
                  to="/explore-registries/irc-registry"
                  fz={{ base: 'caption_s', md: 'caption_l' }}
                  fw={500}
                  className={`${hoverStyle} ${
                    pathname.startsWith('/explore-registries')
                      ? `${activeMenuStyle}`
                      : ''
                  }`}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  Ethics Committees
                </Button>
                <Button
                  size="compact-md"
                  variant="transparent"
                  component={Link}
                  to="/research-registry"
                  fz={{ base: 'caption_s', md: 'caption_l' }}
                  fw={500}
                  className={`${hoverStyle} ${
                    pathname.startsWith('/research-registry')
                      ? `${activeMenuStyle}`
                      : ''
                  }`}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  Research Registry
                </Button>
                <Button
                  size="compact-md"
                  variant="transparent"
                  component={Link}
                  to="/news-announcements"
                  fz={{ base: 'caption_s', md: 'caption_l' }}
                  fw={500}
                  className={`${hoverStyle} ${
                    pathname === '/news-announcements'
                      ? `${activeMenuStyle}`
                      : ''
                  }`}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  News & Announcements
                </Button>
                <Button
                  size="compact-md"
                  variant="transparent"
                  component={Link}
                  to="/faqs"
                  fz={{ base: 'caption_s', md: 'caption_l' }}
                  fw={500}
                  className={`${hoverStyle} ${
                    pathname === '/faqs' ? `${activeMenuStyle}` : ''
                  }`}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  FAQs
                </Button>
                <Button
                  size="compact-md"
                  variant="transparent"
                  component={Link}
                  to="/contact-us"
                  fz={{ base: 'caption_s', md: 'caption_l' }}
                  fw={500}
                  className={`${hoverStyle} ${
                    pathname === '/contact-us' ? `${activeMenuStyle}` : ''
                  }`}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  Contact Us
                </Button>
              </Group>
            )}
          </Flex>

          <Group>
            {token ? (
              <>
                <Tooltip
                  label="Go to Dashboard"
                  position="right"
                  withArrow
                  bg={'gray.1'}
                  c={'black'}
                  transitionProps={{
                    transition: 'pop',
                    duration: 300,
                  }}
                >
                  <ActionIcon
                    radius="full"
                    variant="light"
                    c={theme.colors.gray[1]}
                    h={{ base: rem(32), sm: rem(40) }}
                    w={{ base: rem(32), sm: rem(40) }}
                    onClick={() => navigate(AUTH_DASHBOARD)}
                  >
                    <IconLayoutDashboard height={rem(20)} color="white" />
                  </ActionIcon>
                </Tooltip>

                <Menu
                  shadow="xl"
                  radius="xl"
                  opened={isOpened}
                  onOpen={() => setOpened(true)}
                  onClose={() => setOpened(false)}
                >
                  <Menu.Target>
                    <Box
                      pos="relative"
                      w={{ base: rem(32), sm: rem(40) }}
                      h={{ base: rem(32), sm: rem(40) }}
                    >
                      <ActionIcon
                        radius="full"
                        variant="light"
                        c={theme.colors.gray[1]}
                        h={{ base: rem(32), sm: rem(40) }}
                        w={{ base: rem(32), sm: rem(40) }}
                        onClick={() => setOpened((prev) => !prev)}
                      >
                        <IconBell height={rem(20)} color="white" />
                      </ActionIcon>
                      <Box
                        pos="absolute"
                        top={rem(-4)}
                        right={rem(-4)}
                        miw={rem(20)}
                        mih={rem(20)}
                        px={rem(2)}
                        bg={theme.colors.red[7]}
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
                        {
                          (
                            notificationData?.data as IListReponse<TNotification>
                          )?.data?.unread_count
                        }
                      </Box>
                    </Box>
                  </Menu.Target>
                  <Menu.Dropdown p={0} className="rounded-xl">
                    <Notification setOpened={setOpened} />
                  </Menu.Dropdown>
                </Menu>
                <Avatar
                  component={Link}
                  to={AUTH_DASHBOARD}
                  h={{ base: rem(32), sm: rem(40) }}
                  w={{ base: rem(32), sm: rem(40) }}
                  name={prettyJoin(
                    userData?.data?.data?.first_name as string,
                    userData?.data?.data?.middle_name as string,
                    userData?.data?.data?.last_name as string,
                  )}
                  src={userData?.data?.data?.image}
                  color="white"
                />
              </>
            ) : isSm ? (
              <Button
                variant="default"
                bg="gray.1"
                fz={{ base: 'caption_s', sm: 'caption_l' }}
                c="dark"
                // size={{ base: 'compact-sm', sm: 'compact-md' }}
                // size={isSm? 'compact-sm': 'compact-md'}
                style={{
                  border: 'none',
                }}
                onClick={navigateToLogin}
              >
                <Translation tkey="homepage.login_signup" />
              </Button>
            ) : (
              <ThemeIcon
                p={{ base: 'sm', sm: 'lg' }}
                radius={theme.radius.xl}
                variant="subtle"
                bg="none"
              >
                <Avatar
                  src={avatar}
                  alt="no image here"
                  onClick={navigateToLogin}
                  color="blue"
                  bg="white"
                />
              </ThemeIcon>
            )}
          </Group>
        </Flex>
      </Container>
    </Box>
  );
};

export default GuestHeader;
