import { IResponse } from '@/interface/api.interface';
import { TSuperPostApproval } from '@/validations/dashboard.validation';
import useFetch from '@hooks/useFetch';
import { DonutChart } from '@mantine/charts';
import {
  Button,
  Divider,
  Flex,
  Grid,
  Group,
  Paper,
  rem,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { IconChartHistogram, IconPointFilled } from '@tabler/icons-react';
import { generateDistinctColors } from '@utils/colors.utils';
import ProtocolOversightBox from './protocolOversightBox';

const ProtocolOversightDetails = () => {
  const dashboardData = useFetch<'get', IResponse<TSuperPostApproval>>(
    '/sa-dashboard/index/',
    'get',
  );
  const oversightData = dashboardData?.data?.data;
  if (
    !oversightData ||
    (Array.isArray(oversightData) && oversightData.length === 0)
  ) {
    return null;
  }
  const postApprovalArr = oversightData?.post_approval_reviews ?? [];
  const randomColors = generateDistinctColors(postApprovalArr.length);
  const donutData = postApprovalArr.map((item, i) => ({
    name: item.name,
    value: item.value,
    color: item.color || randomColors[i],
  }));
  const totalValue = postApprovalArr.reduce(
    (sum, item) => sum + (item.value || 0),
    0,
  );
  return (
    <Stack data-testid="protocol-oversight-details">
      <Title order={6} data-testid="dashboard-title">
        Protocol Oversight
      </Title>
      <SimpleGrid cols={4}>
        <ProtocolOversightBox
          title="Total Protocol Submitted"
          count={oversightData?.total_protocols || 0}
          color="bg-gradient-blue"
        />
        <ProtocolOversightBox
          title="Total Protocol Under Reiview"
          count={oversightData?.total_under_review || 0}
          color="bg-gradient-peach"
        />
        <ProtocolOversightBox
          title="Total Protocol Approved"
          count={oversightData?.total_approved || 0}
          color="bg-gradient-green"
        />
        <ProtocolOversightBox
          title="Total Protocol Rejected"
          count={oversightData?.total_rejected || 0}
          color="bg-gradient-peach"
        />
      </SimpleGrid>
      <Grid>
        <Grid.Col span={4}>
          <Stack gap={'md'}>
            <ProtocolOversightBox
              title="Protocol Suspended"
              count={oversightData?.total_suspended || 0}
              color="bg-gradient-green"
              height={rem(100)}
            />
            <ProtocolOversightBox
              title="Protocol Withdrawn"
              count={oversightData?.total_withdrawn || 0}
              color="bg-gradient-peach"
              height={rem(100)}
            />
            <ProtocolOversightBox
              title="Protocols Terminated"
              count={oversightData?.total_terminated || 0}
              color="bg-gradient-blue"
              height={rem(100)}
            />
          </Stack>
        </Grid.Col>
        <Grid.Col span={8}>
          <Paper withBorder p={rem(24)} h={'100%'}>
            <Flex p={0} justify="space-between">
              <Group>
                <IconChartHistogram color="gray" />
                <Text fw={500} fz="caption_l">
                  Post-Approval Overview
                </Text>
              </Group>
              <Button variant="filled" bg="gray.0" size="compact-md">
                <Text c="black" fw={500} fz="caption_l">
                  View All
                </Text>
              </Button>
            </Flex>
            <Flex align="center" h={'100%'} gap={rem(20)} p={rem(15)}>
              <DonutChart
                data={donutData}
                size={200}
                thickness={20}
                chartLabel={`Total ${totalValue}`}
              />
              <Stack w="100%">
                {donutData.map((item, index) => (
                  <Group key={index} align="center" gap="sm" wrap="nowrap">
                    <Button
                      variant="subtle"
                      style={{ backgroundColor: 'transparent' }}
                      leftSection={<IconPointFilled color={item.color} />}
                      size="compact-sm"
                    >
                      {item.name}
                    </Button>
                    <Divider style={{ flex: 1 }} />
                    <Text>{item.value}</Text>
                  </Group>
                ))}
              </Stack>
            </Flex>
          </Paper>
        </Grid.Col>
      </Grid>
    </Stack>
  );
};

export default ProtocolOversightDetails;
