import { useAuthLayout } from '@/layouts/auth/auth.layout';
import {
  ActionIcon,
  Card,
  Group,
  NavLink as MNavLink,
  ScrollArea,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import {
  IconChevronDown,
  IconLayoutSidebarLeftCollapse,
} from '@tabler/icons-react';
import { NavLink, useSearchParams } from 'react-router-dom';
import { ReportNav, reportsNav } from '../data/reports';

interface NavbarProps {
  toggleDesktop?: () => void;
  desktopOpened?: boolean;
}

function Navmenu({
  nav,
  isRoot,
  ircParam,
}: {
  nav: ReportNav;
  isRoot?: boolean;
  ircParam?: string;
}) {
  if ('subNav' in nav) {
    return (
      <MNavLink
        key={nav.id}
        label={nav.label}
        description={nav.description}
        rightSection={<IconChevronDown size={14} />}
        {...(isRoot ? { fw: 500 } : {})}
      >
        {nav.subNav.map((child: ReportNav) => {
          return (
            <Navmenu
              key={child.id}
              nav={child}
              isRoot={false}
              ircParam={ircParam}
            />
          );
        })}
      </MNavLink>
    );
  }
  const to = ircParam ? `${nav.to}?irc=${ircParam}` : nav.to;
  return (
    <MNavLink
      key={nav.id}
      label={nav.label}
      {...(isRoot ? { fw: 500 } : {})}
      description={nav.description}
      component={NavLink}
      to={to}
    />
  );
}

export default function Navbar({ toggleDesktop, desktopOpened }: NavbarProps) {
  const [searchParams] = useSearchParams();
  const ircParam = searchParams.get('irc') || undefined;

  useAuthLayout((options) => {
    if (options?.navbar?.width) {
      options.navbar.width = 350;
    }
  });
  return (
    <Card p={0} h="100%">
      <Stack gap="xs" h="100%">
        <Group justify="space-between" align="center">
          <Text size="sm" fw={600} c="dimmed">
            AVAILABLE REPORTS
          </Text>
          {toggleDesktop && desktopOpened && (
            <Tooltip label="Collapse sidebar" position="right" withArrow>
              <ActionIcon
                onClick={toggleDesktop}
                variant="subtle"
                color="gray"
                size="md"
                visibleFrom="sm"
              >
                <IconLayoutSidebarLeftCollapse size={18} />
              </ActionIcon>
            </Tooltip>
          )}
        </Group>
        <ScrollArea offsetScrollbars="y" style={{ flex: 1 }}>
          <Stack gap="xs">
            {reportsNav.map((nav) => (
              <Navmenu
                key={nav.id}
                nav={nav}
                isRoot={true}
                ircParam={ircParam}
              />
            ))}
          </Stack>
        </ScrollArea>
      </Stack>
    </Card>
  );
}
