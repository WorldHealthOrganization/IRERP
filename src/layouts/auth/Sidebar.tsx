import {
  ActionIcon,
  AppShell,
  Group,
  rem,
  Stack,
  Tooltip,
} from '@mantine/core';
import { IconLayoutSidebarLeftCollapse } from '@tabler/icons-react';
import RegisterButton from './components/RegisterIrcButton';
import SidebarCommonNav from './components/SidebarCommonNav';
import SidebarIrcSection from './components/SidebarIrcSection';
import SidebarMyProtocols from './components/SidebarMyProtocols';
import SidebarSkeleton from './components/SidebarSkeleton';
import SidebarSuperAdminMenu from './components/SidebarSuperAdminMenu';
import SidebarWelcome from './components/SidebarWelcome';
import { useSidebarData } from './hooks/useSidebarData';

interface SidebarProps {
  toggleDesktop?: () => void;
}

const Sidebar = ({ toggleDesktop }: SidebarProps) => {
  const {
    theme,
    settings,
    isLoading,
    userName,
    isSuperAdmin,
    isAccountUser,
    accountIrcs,
    hasReviewPayments,
    myIrcs,
    draftIrc,
    hasValidInstitution,
    showRegisterButton,
  } = useSidebarData();

  if (isLoading) {
    return <SidebarSkeleton />;
  }

  return (
    <AppShell.Navbar bg="gray.0" p="sm" className="overflow-y-auto">
      <Stack gap={16}>
        {/* Sidebar Header with Collapse Toggle */}
        {toggleDesktop && (
          <Group justify="flex-end" mb={rem(-36)}>
            <Tooltip label="Collapse sidebar" position="right" withArrow>
              <ActionIcon
                onClick={toggleDesktop}
                variant="subtle"
                color="gray"
                size="md"
                visibleFrom="sm"
                style={{ transition: 'opacity 0.2s' }}
              >
                <IconLayoutSidebarLeftCollapse size={18} />
              </ActionIcon>
            </Tooltip>
          </Group>
        )}

        {/* Welcome Section */}
        <SidebarWelcome userName={userName} />

        {/* Common Navigation Links */}
        <SidebarCommonNav
          isSuperAdmin={isSuperAdmin}
          isAccountUser={isAccountUser}
          accountIrcs={accountIrcs}
          theme={theme}
        />

        {/* Admin IRC Registration Section */}
        {!!showRegisterButton && !!hasValidInstitution && (
          <RegisterButton
            draftIrc={draftIrc}
            hasValidInstitution={Boolean(hasValidInstitution)}
          />
        )}

        {/* IRC Section for Non-SuperAdmin Roles */}
        {!isSuperAdmin && (
          <SidebarIrcSection
            myIrcs={myIrcs}
            draftIrc={draftIrc}
            settings={settings}
            theme={theme}
          />
        )}

        {/* SuperAdmin Specific Section */}
        {isSuperAdmin && (
          <SidebarSuperAdminMenu settings={settings} theme={theme} />
        )}

        {/* My Protocols Section */}
        <SidebarMyProtocols hasReviewPayments={hasReviewPayments} />
      </Stack>
    </AppShell.Navbar>
  );
};

export default Sidebar;
