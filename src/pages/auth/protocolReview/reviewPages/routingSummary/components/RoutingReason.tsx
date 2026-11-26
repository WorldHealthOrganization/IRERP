import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import { Group, Paper, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconAlertCircleFilled } from '@tabler/icons-react';
import { useSelector } from 'react-redux';

export default function RoutingReason() {
  const { routing } = useSelector(selectProtocolReview);

  return (
    <Stack>
      <Text size="caption_l" fw={600}>
        <Translation tkey="protocols.steps.protocolRoutingSummary.routing.title" />
      </Text>
      <Paper
        bg="blue.0"
        withBorder
        p={'sm'}
        style={{ borderColor: 'var(--mantine-color-blue-3)' }}
        radius="lg"
      >
        <Group align="flex-start" gap={4}>
          <ThemeIcon c="blue" variant="transparent" pt={20}>
            <IconAlertCircleFilled size={24} />
          </ThemeIcon>
          <ReduxViewComponent
            reduxState={routing}
            reference="routing_reason"
            type="rich-text"
            label={
              <Text fz="body_s" fw={500}>
                <Translation tkey="protocols.steps.protocolRoutingSummary.routing.label" />
              </Text>
            }
          />
        </Group>
      </Paper>
    </Stack>
  );
}
