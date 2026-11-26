import { IResponse } from '@/interface/api.interface';
import { TInsight } from '@/validations/alert.validation';
import { TProtocolInsight } from '@/validations/dashboard.validation';
import useFetch from '@hooks/useFetch';
import { Flex, Grid, Title } from '@mantine/core';
import ProtocolOversightBox from './protocolOversightBox';

export default function UserDetail() {
  const protocolInsight = useFetch<
    'get',
    IResponse<TInsight> | IResponse<TProtocolInsight>
  >('/user-dashboard/insights/', 'get');
  const insightData = protocolInsight?.data?.data;

  return (
    <Flex direction="column" h="100%">
      <Title order={6}>My Protocol Insights</Title>
      <Grid mt="md" style={{ flex: 1 }}>
        <Grid.Col span={4}>
          <ProtocolOversightBox
            title="Total Protocol Submitted"
            count={insightData?.submitted_protocols || 0}
            color="bg-gradient-blue"
            height="215"
          />
        </Grid.Col>
        <Grid.Col span={4}>
          <ProtocolOversightBox
            title="Total Protocol Approved"
            count={insightData?.approved_protocols || 0}
            color="bg-gradient-green"
            height="215"
          />
        </Grid.Col>
        <Grid.Col span={4}>
          <ProtocolOversightBox
            title="Total Protocol Reviewed"
            count={insightData?.reviewed_protocols || 0}
            color="bg-gradient-blue"
            height="215"
          />
        </Grid.Col>
      </Grid>
    </Flex>
  );
}
