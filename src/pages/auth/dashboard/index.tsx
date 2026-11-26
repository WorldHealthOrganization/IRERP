import { IListReponse, IResponse } from '@/interface/api.interface.tsx';

import {
  TDashboard,
  TSuperAdminDashboard,
} from '@/validations/dashboard.validation.tsx';
import useFetch from '@hooks/useFetch.tsx';
import { myIrcsQueryOption } from '@hooks/useMyIrcs.tsx';
import { useUserQuery } from '@hooks/useUserQuery.tsx';
import {
  Box,
  Container,
  Grid,
  rem,
  SegmentedControl,
  Stack,
} from '@mantine/core';
import { ErrorState } from '@pages/errorElements.tsx';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import Chart from './components/chart.tsx';
import DashboardUpdate from './components/dashboardUpdate/index.tsx';
import DetailBox from './components/detailBox.tsx';
import ProtocolOversightDetails from './components/protocolOversightDetails.tsx';
import SuperAdminDashboardAlert from './components/SuperAdminDashboardAlert.tsx';
import TenureExpiryAlert from './components/tenureExpiryAlert';
import UserDashboardAlert from './components/UserDashboardAlert.tsx';
import UserDetail from './components/UserDetail.tsx';

export default function Dashboard() {
  const userData = useUserQuery();
  const [activeTab, setActiveTab] = useState('ircs_oversight_compliance');
  const myIRCsQuery = useQuery(myIrcsQueryOption());
  const myIRCs = myIRCsQuery.data?.data?.results || [];
  const dashboardData = useFetch<
    'get',
    IResponse<TSuperAdminDashboard> | IListReponse<TDashboard>
  >('/dashboard', 'get');
  if (dashboardData.error) {
    throw new ErrorState(dashboardData.error);
  }
  const ircRoles = ['admin', 'admin_secretary', 'chairman'];
  const hasProtocolOversightAccess =
    ircRoles.includes(userData?.data?.data?.active_role as string) &&
    myIRCs.every((irc) => {
      return ircRoles.includes(irc?.role) ? irc?.is_active_admin : false;
    });

  const tabs = [
    {
      label: 'IRCs Oversight & Compliance',
      value: 'ircs_oversight_compliance',
    },
    {
      label: 'Protocol Oversight ',
      value: 'protocol_oversight',
    },
  ];

  return (
    <>
      <Container
        size="xxxl"
        bg="white"
        p="md"
        w="100%"
        style={{ borderRadius: 'var(--mantine-radius-md)' }}
        data-testid="dashboard-container"
      >
        {userData?.data?.data?.is_superuser ? (
          <>
            <SegmentedControl
              value={activeTab}
              onChange={setActiveTab}
              data={tabs?.map((tab) => ({
                label: tab.label,
                value: tab.value,
              }))}
              mb="md"
            />
            {activeTab === 'ircs_oversight_compliance' && (
              <Stack gap={rem(24)} data-testid="super-admin-dashboard">
                <Grid>
                  <Grid.Col span={8}>
                    <Chart
                      chartData={
                        dashboardData?.data?.data as TSuperAdminDashboard
                      }
                      data-testid="dashboard-chart"
                    />
                  </Grid.Col>
                  <Grid.Col span={4}>
                    <SuperAdminDashboardAlert />
                  </Grid.Col>
                </Grid>
                <DetailBox
                  complianceData={
                    dashboardData?.data?.data as TSuperAdminDashboard
                  }
                  data-testid="dashboard-detailbox"
                />
              </Stack>
            )}
            {activeTab === 'protocol_oversight' && (
              <Stack pt="md">
                <ProtocolOversightDetails />
              </Stack>
            )}
          </>
        ) : (
          <Stack>
            <Box>
              <Grid>
                <Grid.Col span={8}>
                  <UserDetail />
                </Grid.Col>
                <Grid.Col span={4}>
                  <UserDashboardAlert />
                </Grid.Col>
              </Grid>
            </Box>
            <TenureExpiryAlert />
            <DashboardUpdate data-testid="dashboard-update" />
            {hasProtocolOversightAccess && <ProtocolOversightDetails />}
          </Stack>
        )}
      </Container>
    </>
  );
}
