import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { Card, Group, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconAlertCircleFilled } from '@tabler/icons-react';
import { t } from '@utils/translation';
import { useParams } from 'react-router-dom';

export default function RoutingSummary() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });

  return (
    <Card
      shadow="xs"
      withBorder
      className="border border-[--mantine-color-gray-2]"
      radius="xl"
    >
      <Stack gap={rem(4)}>
        <Group gap={rem(4)} wrap="nowrap" justify="start" align="start">
          <ThemeIcon c="blue" variant="transparent" p={0} m={0}>
            <IconAlertCircleFilled size={24} />
          </ThemeIcon>
          <Text size="caption_l" fw={600} className="text-wrap overflow-hidden">
            {t('protocolReview.sidebar.routingSummary.assignedLabel')}:{' '}
            {protocolData?.summary?.irc_name ||
              t('protocolReview.sidebar.routingSummary.noAssignedLabel')}
          </Text>
        </Group>
        <Stack gap={0}>
          <Text size="caption_l" fw={400} c="dimmed">
            {t('protocolReview.sidebar.routingSummary.reasonLabel')}:
          </Text>
          <Text
            size="caption_l"
            fw={400}
            c="dimmed"
            className="text-wrap overflow-hidden"
          >
            {protocolData?.summary?.routing_reason || '-'}
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
}
