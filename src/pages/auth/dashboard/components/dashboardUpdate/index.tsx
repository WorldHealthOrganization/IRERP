import { IListReponse } from '@/interface/api.interface';
import { TDashboard } from '@/validations/dashboard.validation';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import { Badge, Grid, Group, Stack, Text, Title } from '@mantine/core';
import AllCaughtUp from '../../globalDashboard/component/allCaughtUp';
import MemberResigned from './components/MemberResigned';
import MembershipComplianceIssue from './components/MembershipComplianceIssue';
import Renewal from './components/Renewal';
import UpcomingPhysicalVisit from './components/UpcomingPhysicalVisit';

export default function DashboardUpdate() {
  const dashboardData = useFetch<'get', IListReponse<TDashboard>>(
    '/dashboard',
    'get',
  );
  const data = dashboardData?.data?.data?.results;

  return (
    <>
      {Array.isArray(data) && data.length > 0 ? (
        <Stack data-testid="mock-dashboard-update">
          <Title order={6}>
            <Translation tkey="dashboard.update.title" />
          </Title>
          {Array.isArray(data) &&
            data.map((item: TDashboard, index: number) => {
              const shouldRenderUpdates =
                !item?.compliance ||
                item?.renewal_warning ||
                item?.membership_resigned ||
                (item?.upcoming_physical_visit &&
                  Object.keys(item.upcoming_physical_visit).length > 0);
              return (
                <Stack key={index}>
                  <Group>
                    <Text fz="body_s">{item.name}</Text>
                    <Badge bg="gray.1" c="dimmed" tt="none">
                      {item.role === 'chairman'
                        ? 'Chair'
                        : item.role === 'member'
                          ? 'Member'
                          : item.role === 'admin'
                            ? 'Admin'
                            : item.role === 'secretary_admin'
                              ? 'Secretary Admin'
                              : item.role === 'secretary'
                                ? 'Secretary'
                                : ''}
                    </Badge>
                  </Group>
                  {shouldRenderUpdates ? (
                    <Grid gutter={6}>
                      {!item?.compliance && (
                        <Grid.Col span={3} style={{ display: 'flex' }}>
                          <MembershipComplianceIssue data={item} />
                        </Grid.Col>
                      )}
                      {item?.renewal_warning && (
                        <Grid.Col span={3} style={{ display: 'flex' }}>
                          <Renewal data={item} />
                        </Grid.Col>
                      )}
                      {item?.membership_resigned && (
                        <Grid.Col span={3} style={{ display: 'flex' }}>
                          <MemberResigned data={item} />
                        </Grid.Col>
                      )}
                      {item.upcoming_physical_visit &&
                        Object.keys(item.upcoming_physical_visit).length >
                          0 && (
                          <Grid.Col span={3} style={{ display: 'flex' }}>
                            <UpcomingPhysicalVisit data={item} />
                          </Grid.Col>
                        )}
                    </Grid>
                  ) : (
                    <AllCaughtUp />
                  )}
                </Stack>
              );
            })}
        </Stack>
      ) : (
        ''
      )}
    </>
  );
}
