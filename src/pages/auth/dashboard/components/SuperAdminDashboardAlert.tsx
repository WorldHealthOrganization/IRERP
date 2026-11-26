import { IListReponse } from '@/interface/api.interface';
import generateUrl from '@/layouts/auth/utils/generateUrl';
import { TAlertUser } from '@/validations/alert.validation';
import { TAlert } from '@/validations/dashboard.validation';
import { TUrl } from '@/validations/notification.validation';
import useFetch from '@hooks/useFetch';
import { Group, Paper, Text } from '@mantine/core';
import { IconChartHistogram } from '@tabler/icons-react';
import SimpleScrollList from './animation/cardAnimation';
import DashboardAlertReminder from './DashboardAlertReminder';
import Nodata from './Nodata';

export default function SuperAdminDashboardAlert() {
  const dashboardData = useFetch<
    'get',
    IListReponse<TAlertUser> | IListReponse<TAlert>
  >('/user-dashboard/alerts/', 'get');
  const alertData = dashboardData?.data?.data?.results || [];
  if (!alertData.length) {
    return <Nodata />;
  }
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
    <Paper h={'100%'} withBorder p={'sm'}>
      <Group>
        <IconChartHistogram color="gray" />
        <Text fw={500} fz="caption_l">
          Alerts and Reminders
        </Text>
      </Group>
      <SimpleScrollList items={items} />
    </Paper>
  );
}
