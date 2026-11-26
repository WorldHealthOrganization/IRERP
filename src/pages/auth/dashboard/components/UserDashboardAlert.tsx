import { IListReponse } from '@/interface/api.interface';
import generateUrl from '@/layouts/auth/utils/generateUrl';
import { TAlertUser } from '@/validations/alert.validation';
import { TAlert } from '@/validations/dashboard.validation';
import { TUrl } from '@/validations/notification.validation';
import useFetch from '@hooks/useFetch';
import { Flex, Group, Paper, Title } from '@mantine/core';
import { IconBellZ } from '@tabler/icons-react';
import SimpleScrollList from './animation/cardAnimation';
import DashboardAlertReminder from './DashboardAlertReminder';
import Nodata from './Nodata';

export default function UserDashboardAlert() {
  const dashboardData = useFetch<
    'get',
    IListReponse<TAlertUser> | IListReponse<TAlert>
  >('/user-dashboard/alerts/', 'get');
  const alertData = dashboardData?.data?.data?.results || [];

  const items = alertData.map((alert) => (
    <DashboardAlertReminder
      title={alert?.title || ''}
      description={alert?.message || ''}
      link={generateUrl(alert?.action_params as TUrl) || ''}
      bgcolor="orange.1"
      iconColor="#da2d33"
      date={alert?.date}
      actionTitle={alert?.action_params?.action_title || ''}
    />
  ));

  return (
    <Flex direction="column" h="100%">
      <Group gap={4}>
        <IconBellZ color="gray" size={28} stroke={1.5} />
        <Title order={6}>Alerts and Reminders</Title>
      </Group>
      <Paper h="100%" mt="md" withBorder style={{ flex: 1 }}>
        {items.length ? <SimpleScrollList items={items} /> : <Nodata />}
      </Paper>
    </Flex>
  );
}
