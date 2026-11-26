import Translation from '@components/Translation';
import {
  Button,
  Card,
  Flex,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';

export default function MakePaymentNotice({
  onMakePayment,
}: {
  onMakePayment?: () => void;
}) {
  const theme = useMantineTheme();
  const color = 'blue';
  const titleKey = 'protocolReview.tabs.payment.notice.title';
  const messageKey = 'protocolReview.tabs.payment.notice.message';

  return (
    <Card
      bg={`${color}.0`}
      radius="lg"
      p="xs"
      style={{
        border: `1px solid ${theme.colors[color][7]}`,
      }}
      mb={rem(16)}
    >
      <Text mb={rem(8)} fw={500} c={`${color}.10`} size="caption_l">
        <Translation tkey={titleKey} />
      </Text>

      <Flex gap="xs" align="flex-start">
        <IconInfoCircle size={16} color="gray" style={{ flexShrink: 0 }} />
        <Stack gap="xs" style={{ flex: 1 }}>
          <Text fz="caption_m" fs="italic" fw={400} c="dimmed">
            <Translation tkey={messageKey} />
          </Text>
          {onMakePayment && (
            <Button
              size="xs"
              variant="light"
              color={color}
              onClick={onMakePayment}
              style={{ alignSelf: 'flex-start' }}
            >
              <Translation tkey="protocolReview.tabs.payment.notice.buttonLabel" />
            </Button>
          )}
        </Stack>
      </Flex>
    </Card>
  );
}
