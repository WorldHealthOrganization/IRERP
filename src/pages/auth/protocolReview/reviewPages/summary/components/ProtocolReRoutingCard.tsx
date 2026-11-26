import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import Translation from '@components/Translation';
import {
  Button,
  Card,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { handleOpenProtocolReRoutingConfirmationModal } from './ProtocolReRoutingConfirmationModal';

export default function ProtocolReRoutingCard() {
  const theme = useMantineTheme();
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });

  if (!protocolData?.summary?.routing_reason) return null;

  return (
    <Card
      bg="orange.0"
      radius="lg"
      p="xs"
      style={{
        border: `1px solid ${theme.colors.orange[7]}`,
      }}
      mb={rem(16)}
    >
      <Group
        justify="space-between"
        align="flex-start"
        className="overflow-hidden flex-nowrap"
        w="full"
      >
        <Text mb={rem(8)} fw={500} c={theme.colors.orange[10]} size="caption_l">
          <Translation tkey="protocolReview.tabs.summary.protocolReRouting.cardTitle" />
        </Text>
        <Button
          variant="filled"
          bg="orange.2"
          size="xs"
          c="orange.9"
          tt="none"
          className="cursor-pointer"
          onClick={handleOpenProtocolReRoutingConfirmationModal}
        >
          <Translation tkey="protocolReview.tabs.summary.protocolReRouting.confirmLabel" />
        </Button>
      </Group>

      <Flex gap="xs">
        <IconInfoCircle size={16} color="gray" style={{ flexShrink: 0 }} />
        <Stack gap={0} mb="xs">
          <Text fz="caption_m" fs="italic" fw={400} c="dimmed">
            <Translation tkey="protocolReview.tabs.summary.protocolReRouting.cardDesc" />
          </Text>
        </Stack>
      </Flex>
    </Card>
  );
}
