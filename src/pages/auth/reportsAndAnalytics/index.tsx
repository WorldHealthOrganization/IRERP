import { AuthLayoutContext } from '@/layouts/auth/auth.layout';
import AuthHeader from '@/layouts/auth/Header';
import { ROUTEMAP } from '@/route-names';
import {
  ActionIcon,
  AppShell,
  Button,
  Card,
  Group,
  Tooltip,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconLayoutSidebarLeftExpand,
} from '@tabler/icons-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import Navbar from './components/navbar';
import Reports from './pages';

export default function ReportsAndAnalyticsPage() {
  const navigate = useNavigate();
  const { toggleDesktop, desktopOpened } =
    useOutletContext<AuthLayoutContext>();
  return (
    <>
      <AuthHeader
        leftSection={
          <Group gap="xs">
            {!desktopOpened && (
              <Tooltip label="Expand sidebar" position="right" withArrow>
                <ActionIcon
                  onClick={toggleDesktop}
                  variant="subtle"
                  color="gray"
                  size="lg"
                  visibleFrom="sm"
                >
                  <IconLayoutSidebarLeftExpand size={20} />
                </ActionIcon>
              </Tooltip>
            )}
            <Button
              leftSection={<IconArrowLeft size="18" />}
              onClick={() => navigate(ROUTEMAP.AUTH_DASHBOARD)}
              variant="outline"
              size="sm"
              radius={'md'}
            >
              Back to Dashboard
            </Button>
          </Group>
        }
      />
      <Card shadow="sm" radius="md" p="lg" withBorder mih="calc(100vh - 108px)">
        <Reports />
      </Card>
      <AppShell.Navbar p="lg">
        <Navbar toggleDesktop={toggleDesktop} desktopOpened={desktopOpened} />
      </AppShell.Navbar>
    </>
  );
}
