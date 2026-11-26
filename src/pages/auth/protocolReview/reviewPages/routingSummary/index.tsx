import Translation from '@components/Translation';
import { Card, Divider, rem, Stack, Text } from '@mantine/core';
import { ScrollRestoration } from 'react-router-dom';
import RoutingViewFields from './components/RoutingViewFields';

export default function ProtocolReviewRoutingSummary() {
  return (
    <>
      <ScrollRestoration />
      <Card radius="xxl" bg="white" p={rem(24)}>
        <Text fz="body_m" fw={500}>
          <Translation tkey="protocols.steps.protocolRoutingSummary.topic" />
        </Text>
        <Divider mt={'md'} mb={'md'} />
        <Stack p={0} m={0}>
          <RoutingViewFields />
        </Stack>
      </Card>
    </>
  );
}
