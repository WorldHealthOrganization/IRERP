import { ALL_IRCS_ROUTE } from '@/route-names';
import Navmenu from '@components/Navmenu';
import {
  Image,
  MantineTheme,
  Stack,
  Text,
  ThemeIcon,
  rem,
} from '@mantine/core';
import { IconSettings } from '@tabler/icons-react';
import allIrcImage from '../../../assets/superAdmin/allIRC.svg';
import newsImage from '../../../assets/superAdmin/news.svg';

import { TPlatformConfiguration } from '@/validations/platform.validation';

interface SidebarSuperAdminMenuProps {
  settings: TPlatformConfiguration;
  theme: MantineTheme;
}

const SidebarSuperAdminMenu = ({
  settings,
  theme,
}: SidebarSuperAdminMenuProps) => {
  return (
    <Stack gap={0}>
      <Text fw={500} size="caption_m" c="gray" py={rem(8)} pl={rem(4)}>
        Super Admin
      </Text>
      <Navmenu
        path={ALL_IRCS_ROUTE}
        icon={
          <ThemeIcon variant="subtle" size={rem(24)}>
            <Image src={allIrcImage} />
          </ThemeIcon>
        }
        c={theme.colors.gray[12]}
        label={
          <Text fz="caption_l" fw={500}>
            All {settings?.erc_name}s
          </Text>
        }
      />
      <Navmenu
        path="/auth/platform-settings"
        icon={<IconSettings size={24} color="gray" />}
        c={theme.colors.gray[12]}
        label={
          <Text fz="caption_l" fw={500}>
            Platform Configuration
          </Text>
        }
      />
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
    </Stack>
  );
};

export default SidebarSuperAdminMenu;
