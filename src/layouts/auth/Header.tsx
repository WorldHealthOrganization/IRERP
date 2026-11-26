import { useAppBrandingData } from '@hooks/useAppBrandingData';
import {
  ActionIcon,
  AppShell,
  Box,
  Burger,
  Flex,
  Group,
  Image,
  rem,
  Skeleton,
  Text,
} from '@mantine/core';
import { IconLayoutSidebarLeftExpand } from '@tabler/icons-react';
import { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import NotificationMenu from './components/NotificationMenu';
import ProfileMenu from './components/ProfileMenu';

interface AuthHeaderProps {
  leftSection?: ReactElement;
  rightSection?: ReactElement;
  midSection?: ReactElement;
  leftOptions?: {
    onlyLogo: boolean;
  };
  toggleMobile?: () => void;
  mobileOpened?: boolean;
  toggleDesktop?: () => void;
  desktopOpened?: boolean;
  showDefaultSidebar?: boolean;
}

const LeftSection = ({
  leftOptions,
}: {
  leftOptions: { onlyLogo: boolean };
}) => {
  // const navigate = useNavigate();
  const { brandingData, isLoading } = useAppBrandingData();

  return isLoading ? (
    <>
      <Flex direction={'row'} align="center" justify="center" gap={rem(7)}>
        <Skeleton circle height={50} width={50} my={'xs'} />
        <Skeleton circle height={50} width={50} my={'xs'} />
        <Skeleton width={72} height={28} />
        <Skeleton width={212} ml={rem(12)} height={36} />
      </Flex>
    </>
  ) : (
    <Group gap="xs">
      {/* @ts-expect-error to is valid props of Link */}
      <Group component={Link} to="/">
        <Image
          src={brandingData?.logo_first}
          alt={`${brandingData?.nhrc_name ?? 'Organisation'} logo`}
          h={50}
          w={50}
        />

        {brandingData?.logo_second && (
          <Image
            src={brandingData.logo_second}
            alt="Partner logo"
            h={50}
            w={50}
            style={{ objectFit: 'contain' }}
          />
        )}
      </Group>

      {!leftOptions.onlyLogo && (
        <>
          <Text size="lg" fw={500}>
            {brandingData?.portal_name}
          </Text>

          {/* <Button
            leftSection={<IconFiles />}
            variant="subtle"
            c="gray.6"
            onClick={() => navigate('/auth/explore-registries/irc-registry')}
          >
            Explore the Registries
          </Button> */}
        </>
      )}
    </Group>
  );
};

const RightSection = () => {
  return (
    <Group gap={rem(16)}>
      <NotificationMenu />
      <ProfileMenu />
    </Group>
  );
};

export default function AuthHeader({
  leftSection,
  rightSection,
  midSection,
  leftOptions = { onlyLogo: false },
  toggleMobile,
  mobileOpened,
  toggleDesktop,
  desktopOpened,
  showDefaultSidebar,
}: AuthHeaderProps) {
  return (
    <AppShell.Header>
      <Flex
        h="100%"
        w="100%"
        align="center"
        justify="space-between"
        gap="xs"
        px="md"
      >
        <Group gap={4} miw="fit-content" maw="fit-content" wrap="nowrap">
          {toggleMobile && (
            <Burger
              opened={mobileOpened}
              onClick={toggleMobile}
              hiddenFrom="sm"
              size="sm"
            />
          )}
          {toggleDesktop && showDefaultSidebar && !desktopOpened && (
            <ActionIcon
              onClick={toggleDesktop}
              variant="subtle"
              color="gray"
              visibleFrom="sm"
              size="lg"
              title="Expand sidebar"
            >
              <IconLayoutSidebarLeftExpand size={20} />
            </ActionIcon>
          )}
          {leftSection || <LeftSection leftOptions={leftOptions} />}
        </Group>

        <Box miw={0} style={{ flexGrow: 1, textAlign: 'center' }}>
          {midSection || <Group></Group>}
        </Box>

        <Box miw="fit-content" maw="25%" style={{ textAlign: 'right' }}>
          {rightSection || <RightSection />}
        </Box>
      </Flex>
    </AppShell.Header>
  );
}
