import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { getProtocolReviewRoute } from '@pages/auth/protocolReview/utils';
import { usePaymentAlertHistory } from '@/queries/paymentAlertQuery';
import useTranslation from '@hooks/useTranslation';
import {
  Badge,
  Button,
  Card,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconBellRinging } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNavigate, useParams } from 'react-router-dom';

export default function PaymentAlertNotice() {
  const { t } = useTranslation();
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const { id, type } = useParams<ProtocolReviewParams>();

  const historyQuery = usePaymentAlertHistory(id as ID);
  const alerts = historyQuery?.data?.data?.results ?? [];
  const latestAlert = alerts[0];

  if (historyQuery.isPending) return null;
  if (!latestAlert) return null;

  const color = 'blue';

  const handleViewPayment = () => {
    navigate(
      getProtocolReviewRoute({
        id,
        type,
        step: PROTOCOL_REVIEW_ROUTE_STEPS.PAYMENT,
      }),
    );
  };

  return (
    <Card
      data-testid="payment-alert-notice"
      bg={`${color}.0`}
      radius="lg"
      p="xs"
      style={{
        border: `1px solid ${theme.colors[color][7]}`,
      }}
      mb={rem(16)}
    >
      <Group justify="space-between" gap={rem(8)} mb={rem(8)}>
        <Text fw={500} c={`${color}.10`} size="caption_l">
          {t('protocolReview.tabs.payment.alert.noticeTitle')}
        </Text>
        {!latestAlert?.is_read && (
          <Badge size="xs" color="orange.7" variant="light">
            {t('protocolReview.tabs.payment.alert.unreadLabel')}
          </Badge>
        )}
      </Group>

      <Flex gap="xs" align="flex-start">
        <IconBellRinging
          size={16}
          color={theme.colors[color][8]}
          style={{ flexShrink: 0, marginTop: 4 }}
        />
        <Stack gap="xs" style={{ flex: 1 }}>
          <Text fz="caption_m" fs="italic" fw={400} c="dimmed">
            {latestAlert?.message ||
              latestAlert?.title ||
              t('protocolReview.tabs.payment.alert.noticeMessage')}
          </Text>
          {!!latestAlert?.created_at && (
            <Text fz="caption_s" c="dimmed" fw={400}>
              {t('protocolReview.tabs.payment.alert.sentAtLabel')}{' '}
              {dayjs(latestAlert.created_at).format(
                import.meta.env.VITE_DATE_FORMAT,
              )}
            </Text>
          )}
          <Button
            data-testid="payment-alert-notice-cta"
            size="xs"
            variant="light"
            color={color}
            onClick={handleViewPayment}
            style={{ alignSelf: 'flex-start' }}
          >
            {t('protocolReview.tabs.payment.alert.viewPaymentButton')}
          </Button>
        </Stack>
      </Flex>
    </Card>
  );
}
