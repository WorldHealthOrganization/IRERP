import { usePlatformSettings } from '@hooks/useAppSettings';
import { Divider, Group, rem, Stack, Tabs, Text } from '@mantine/core';

type Filters = {
  action: string;
  start_date: string;
  end_date: string;
  model_name: string;
  query: string;
};

interface AuditProps {
  setFilters: (filters: Partial<Filters>) => void;
}

const AuditLogHeader = ({ setFilters }: AuditProps) => {
  const { settings } = usePlatformSettings();
  return (
    <>
      <Stack gap={rem(16)}>
        <Stack gap={rem(0)}>
          <Text fz={'body_m'} fw={500}>
            Audit Logs
          </Text>
          <Text fz={'caption_l'} fw={400} c={'dimmed'}>
            View detailed records of user actions and system events to monitor
            activity and ensure platform integrity.
          </Text>
        </Stack>
        <Stack gap={0}>
          <Group>
            <Tabs
              defaultValue="all"
              color="blue.5"
              c="gray"
              fw={500}
              onChange={(value) => {
                setFilters({ model_name: value === 'all' ? '' : value || '' });
              }}
              classNames={{
                tab: 'text-gray-600 data-[active=true]:text-black',
              }}
            >
              <Tabs.List>
                <Tabs.Tab value="all">All</Tabs.Tab>
                <Tabs.Tab value="profile">User</Tabs.Tab>
                <Tabs.Tab value="irc">{settings.erc_name}</Tabs.Tab>
                <Tabs.Tab value="announcement">Announcement</Tabs.Tab>
                <Tabs.Tab value="appSetting">Platform Configuration</Tabs.Tab>
              </Tabs.List>
            </Tabs>
          </Group>
          <Divider />
        </Stack>
      </Stack>
    </>
  );
};

export default AuditLogHeader;
