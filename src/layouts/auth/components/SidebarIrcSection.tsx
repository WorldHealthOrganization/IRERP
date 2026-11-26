import { IRC } from '@/interface/irc.interface';
import { AUTH_IRC_REGISTER_REVIEW_ROUTE, ROUTEMAP } from '@/route-names';
import Navmenu from '@components/Navmenu';
import {
  Badge,
  Button,
  Divider,
  Flex,
  Group,
  MantineTheme,
  Stack,
  Text,
  rem,
} from '@mantine/core';
import {
  IconCalendarDue,
  IconChartDonut,
  IconClockHour3,
  IconNotes,
  IconOctagonMinus,
  IconRosetteDiscountCheckFilled,
  IconSitemap,
  IconUserSearch,
} from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { formatIrcName, getRoleDisplayLabel } from '@utils/irc.utils';
import { createRoutePath } from '@utils/route.utils';
import { MyIRC } from '../hooks/useSidebarData';

import { TPlatformConfiguration } from '@/validations/platform.validation';

interface SidebarIrcSectionProps {
  myIrcs: MyIRC[];
  draftIrc?: IRC;
  settings: TPlatformConfiguration;
  theme: MantineTheme;
}

const SidebarIrcSection = ({
  myIrcs,
  draftIrc,
  settings,
  theme,
}: SidebarIrcSectionProps) => {
  // Logic to determine if section should be shown
  const activeIrcsCount = myIrcs.length - (draftIrc ? 1 : 0);

  if (activeIrcsCount <= 0) {
    return null;
  }

  return (
    <Stack gap={rem(4)}>
      <Stack pl={rem(15)} gap={0}>
        <Text fw={500} fz="sm" c="dimmed" py={rem(6)}>
          MY {settings.erc_name}s
        </Text>
      </Stack>

      {myIrcs.map((myIrc) => {
        if (myIrc.irc.is_draft) return null;
        const ircStatus = myIrc.irc.irc_status;
        const roleMap: Record<string, string> = {
          chairman: 'Chair',
          member: 'Member',
          admin: 'Admin',
          secretary: 'Secretary',
        };
        return (
          <Stack key={myIrc.irc.id} gap={rem(0)}>
            <Flex
              justify="center"
              gap={rem(8)}
              pl={rem(15)}
              align="center"
              py={rem(4)}
            >
              <Text fz="caption_m" truncate fw={500}>
                {formatIrcName(myIrc.irc.name, myIrc.irc.district)}
              </Text>
              <Badge
                variant="default"
                bg={theme.colors.gray[2]}
                c="gray.7"
                tt="none"
                radius="sm"
                className="min-w-fit"
              >
                {roleMap[myIrc.role] || getRoleDisplayLabel(myIrc.role)}
              </Badge>
              <Divider style={{ flex: 1 }} />
            </Flex>
            <Navmenu
              path={AUTH_IRC_REGISTER_REVIEW_ROUTE.replace(
                ':id',
                String(myIrc.irc.id),
              )}
              disabled={!myIrc?.irc?.id}
              icon={<IconSitemap size={20} color="gray" />}
              label={
                <Group justify="space-between" gap={rem(4)}>
                  <Text fz="caption_l" fw={500}>
                    Workspace
                  </Text>

                  <Button
                    radius="md"
                    p={rem(4)}
                    pr={rem(6)}
                    h={rem(20)}
                    w="fit-content"
                    bg={
                      ircStatus === 'pending_approval'
                        ? theme.colors.gray[1]
                        : ircStatus === 'active'
                          ? theme.colors.green[2]
                          : ircStatus === 'rejected'
                            ? theme.colors.red[2]
                            : theme.colors.gray[1]
                    }
                    variant="default"
                    leftSection={
                      ircStatus === 'pending_approval' ? (
                        <IconClockHour3
                          color="gray"
                          className="-mr-1"
                          size={15}
                        />
                      ) : ircStatus === 'active' ? (
                        <IconRosetteDiscountCheckFilled
                          color={theme.colors.green[10]}
                          size={14}
                        />
                      ) : ircStatus === 'rejected' ? (
                        <IconOctagonMinus
                          color={theme.colors.red[10]}
                          size={15}
                        />
                      ) : (
                        <IconClockHour3 color="gray" size={15} />
                      )
                    }
                    fz="xs"
                    c={
                      ircStatus === 'pending_approval'
                        ? 'gray'
                        : ircStatus === 'active'
                          ? theme.colors.green[10]
                          : ircStatus === 'rejected'
                            ? theme.colors.red[10]
                            : 'gray'
                    }
                    fw={500}
                    ta="center"
                  >
                    {normalizeSnakeCase(ircStatus as string)}
                  </Button>
                </Group>
              }
            />
            <Navmenu
              path={`/auth/protocols/${myIrc?.irc?.id}/${myIrc?.role}`}
              disabled={ircStatus !== 'active'}
              icon={<IconNotes size={20} color="gray" />}
              label={
                <Text fz="caption_l" fw={500}>
                  Protocols
                </Text>
              }
            />
            <Navmenu
              path={`/auth/meeting/${myIrc?.irc?.id}`}
              icon={<IconCalendarDue size={20} color="gray" />}
              disabled={ircStatus !== 'active'}
              label={
                <Text fz="caption_l" fw={500}>
                  Meetings
                </Text>
              }
            />
            <Navmenu
              path={`/auth/monitoring/${myIrc?.irc?.id}`}
              icon={<IconCalendarDue size={20} color="gray" />}
              disabled={ircStatus !== 'active'}
              label={
                <Text fz="caption_l" fw={500}>
                  Monitoring Visits
                </Text>
              }
            />
            {['admin', 'secretary_admin'].includes(myIrc.role) && (
              <>
                <Navmenu
                  path={createRoutePath(
                    {
                      reportType: 'allProtocols',
                    },
                    ROUTEMAP.AUTH_REPORTS_AND_ANALYTICS_ROUTE,
                    `irc=${myIrc?.irc?.id}`,
                  )}
                  icon={<IconChartDonut size={24} color="gray" />}
                  c={theme.colors.gray[12]}
                  disabled={ircStatus !== 'active'}
                  label={
                    <Text fz="caption_l" fw={500}>
                      Reports & Analytics
                    </Text>
                  }
                />
                <Navmenu
                  path={createRoutePath(
                    {},
                    ROUTEMAP.AUTH_REVIEWERS_ROUTE,
                    `irc=${myIrc?.irc?.id}`,
                  )}
                  icon={<IconUserSearch size={22} color="gray" />}
                  c={theme.colors.gray[12]}
                  disabled={ircStatus !== 'active'}
                  label={
                    <Text fz="caption_l" fw={500}>
                      Reviewers
                    </Text>
                  }
                />
              </>
            )}
            {myIrc.role === 'secretary' && (
              <Navmenu
                path={createRoutePath(
                  {},
                  ROUTEMAP.AUTH_REVIEWERS_ROUTE,
                  `irc=${myIrc?.irc?.id}`,
                )}
                icon={<IconUserSearch size={22} color="gray" />}
                c={theme.colors.gray[12]}
                disabled={ircStatus !== 'active'}
                label={
                  <Text fz="caption_l" fw={500}>
                    Reviewers
                  </Text>
                }
              />
            )}
          </Stack>
        );
      })}
    </Stack>
  );
};

export default SidebarIrcSection;
