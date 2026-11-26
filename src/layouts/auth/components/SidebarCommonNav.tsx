import { ROUTEMAP } from '@/route-names';
import Navmenu from '@components/Navmenu';
import { Image, MantineTheme, Stack, Text, ThemeIcon } from '@mantine/core';
import {
  IconChartDonut,
  IconLayoutDashboard,
  IconUserSearch,
  IconWallet,
} from '@tabler/icons-react';
import { formatIrcName } from '@utils/irc.utils';
import { createRoutePath } from '@utils/route.utils';
import newsImage from '../../../assets/superAdmin/news.svg';

interface SidebarCommonNavProps {
  isSuperAdmin: boolean;
  isAccountUser: boolean;
  /** IRCs the user is an account user of (for the Reviewers links) */
  accountIrcs?: { id: number; name: string; district?: string | null }[];
  theme: MantineTheme;
}

const SidebarCommonNav = ({
  isSuperAdmin,
  isAccountUser,
  accountIrcs = [],
  theme,
}: SidebarCommonNavProps) => {
  return (
    <Stack gap={0}>
      <Navmenu
        path="/auth/dashboard"
        icon={
          <ThemeIcon size={20} pos="relative" left={2} variant="subtle">
            <IconLayoutDashboard color="gray" />
          </ThemeIcon>
        }
        label={
          <Text fz="caption_l" fw={500}>
            Dashboard
          </Text>
        }
      />

      {!isSuperAdmin && (
        <Navmenu
          path="/auth/news-announcements"
          label={
            <Text fz="caption_l" fw={500}>
              News & Announcements
            </Text>
          }
          icon={
            <ThemeIcon variant="subtle">
              <Image src={newsImage} />
            </ThemeIcon>
          }
        />
      )}

      {isAccountUser && (
        <Navmenu
          path={ROUTEMAP.AUTH_PROTOCOL_FEES_ROUTE}
          icon={<IconWallet size={20} color="gray" />}
          label={
            <Text fz="caption_l" fw={500}>
              Protocol Fees
            </Text>
          }
        />
      )}

      {isAccountUser &&
        accountIrcs.map((irc) => (
          <Navmenu
            key={irc.id}
            path={createRoutePath(
              {},
              ROUTEMAP.AUTH_REVIEWERS_ROUTE,
              `irc=${irc.id}`,
            )}
            icon={<IconUserSearch size={22} color="gray" />}
            c={theme.colors.gray[12]}
            label={
              <Text fz="caption_l" fw={500}>
                {accountIrcs.length > 1
                  ? `Reviewers (${formatIrcName(irc.name, irc.district)})`
                  : 'Reviewers'}
              </Text>
            }
          />
        ))}

      {isSuperAdmin && (
        <>
          <Navmenu
            path={createRoutePath(
              {
                reportType: 'allProtocols',
              },
              ROUTEMAP.AUTH_REPORTS_AND_ANALYTICS_ROUTE,
            )}
            icon={<IconChartDonut size={24} color="gray" />}
            c={theme.colors.gray[12]}
            label={
              <Text fz="caption_l" fw={500}>
                Reports & Analytics
              </Text>
            }
          />
          <Navmenu
            path={ROUTEMAP.AUTH_REVIEWERS_ROUTE}
            icon={<IconUserSearch size={22} color="gray" />}
            c={theme.colors.gray[12]}
            label={
              <Text fz="caption_l" fw={500}>
                Reviewers
              </Text>
            }
          />
        </>
      )}
    </Stack>
  );
};

export default SidebarCommonNav;
