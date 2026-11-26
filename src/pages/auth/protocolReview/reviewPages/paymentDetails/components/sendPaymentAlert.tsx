import { PAYMENT_STATUS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import {
  paymentAlertHistoryQueryKey,
  usePaymentAlertHistory,
  useSendPaymentAlert,
} from '@/queries/paymentAlertQuery';
import useProtocolReview from '@/queries/protocolQuery';
import {
  paymentAlertMessageSchema,
  TPaymentAlertMessage,
} from '@/validations/paymentAlert.validation';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Collapse,
  Divider,
  Flex,
  Group,
  Loader,
  Paper,
  rem,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  ThemeIcon,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { useDisclosure } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconBell, IconChevronDown, IconSend } from '@tabler/icons-react';
import { toastApiError } from '@utils/api.utils';
import { formatDateTime } from '@utils/date.utils';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function SendPaymentAlert() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [protocol] = useProtocolReview({ protocolId: id as ID });
  const { protocol: protocolData } = useProtocolReviewUtils({ protocolId: id });
  const isPaymentPending =
    !protocolData?.payment ||
    protocolData?.payment?.payment_status === PAYMENT_STATUS.PENDING;
  const [opened, { toggle }] = useDisclosure(!!isPaymentPending);
  const [showAllHistory, setShowAllHistory] = useState(false);

  const historyQuery = usePaymentAlertHistory(id as ID);
  const sendAlertMutation = useSendPaymentAlert(id as ID);

  const alerts = [...(historyQuery?.data?.data?.results ?? [])].sort(
    (a, b) =>
      new Date(b?.created_at || 0).getTime() -
      new Date(a?.created_at || 0).getTime(),
  );
  const visibleAlerts = showAllHistory ? alerts : alerts.slice(0, 3);

  const feeLabel = `${protocol?.about?.currency || 'NPR'} ${Number(
    protocol?.about?.protocol_submission_fee || 0,
  ).toLocaleString()}`;
  const templateMessage = t(
    'protocolReview.tabs.payment.alert.defaultMessage',
    { fee: feeLabel },
  );

  const form = useForm<TPaymentAlertMessage>({
    mode: 'controlled',
    initialValues: { message: '' },
    validate: zodResolver(paymentAlertMessageSchema),
  });

  const messagePrefilledRef = useRef(false);

  useEffect(() => {
    if (templateMessage && !messagePrefilledRef.current) {
      form.setFieldValue('message', templateMessage);
      messagePrefilledRef.current = true;
    }
  }, [templateMessage, form]);

  const handleSendAlert = (values: TPaymentAlertMessage) => {
    sendAlertMutation.mutate(
      { message: values.message.trim() },
      {
        onSuccess: () => {
          form.setFieldValue('message', '');
          queryClient.refetchQueries({
            queryKey: paymentAlertHistoryQueryKey(id as ID),
          });
          notifications.show({
            color: 'green',
            message: t('protocolReview.tabs.payment.alert.sentSuccess'),
          });
        },
        onError: (error) => {
          toastApiError(error);
        },
      },
    );
  };

  const isSendDisabled =
    !form.values.message.trim() || sendAlertMutation.isPending;
  const messageLength = form.values.message.length;
  const lastSentAt = alerts[0]?.created_at;

  // Show the secretary exactly what goes out before sending it.
  const confirmSendAlert = (values: TPaymentAlertMessage) => {
    modals.openConfirmModal({
      title: t('protocolReview.tabs.payment.alert.confirmTitle'),
      centered: true,
      children: (
        <Stack gap={rem(8)}>
          <Text fz="sm" c="dimmed">
            {t('protocolReview.tabs.payment.alert.confirmDescription')}
          </Text>
          <Paper withBorder radius="md" p="sm" bg="gray.0">
            <Text fz="sm" style={{ whiteSpace: 'pre-wrap' }}>
              {values.message.trim()}
            </Text>
          </Paper>
        </Stack>
      ),
      labels: {
        confirm: t('protocolReview.tabs.payment.alert.sendButtonLabel'),
        cancel: t('common.buttons.cancel'),
      },
      onConfirm: () => handleSendAlert(values),
    });
  };

  return (
    <Card
      data-testid="send-payment-alert-card"
      radius="lg"
      bg="white"
      p={0}
      withBorder
    >
      <Group
        justify="space-between"
        align="center"
        wrap="nowrap"
        gap={rem(12)}
        p={rem(16)}
        bg="yellow.0"
      >
        <Group gap={rem(12)} wrap="nowrap" align="center">
          <ThemeIcon size={rem(36)} radius="md" color="yellow" variant="light">
            <IconBell size={18} />
          </ThemeIcon>
          <Stack gap={rem(2)}>
            <Text fz="sm" fw={700} c="dark.7" lh={1.3}>
              {t('protocolReview.tabs.payment.alert.sendTitle')}
            </Text>
            <Text fz="xs" c="dimmed" maw={rem(540)}>
              {t('protocolReview.tabs.payment.alert.sendDescription')}
            </Text>
          </Stack>
        </Group>

        <Group gap={rem(8)} wrap="nowrap">
          {isPaymentPending && (
            <Badge color="orange" variant="light" tt="none">
              {t('protocolReview.tabs.payment.alert.pendingBadge')}
            </Badge>
          )}
          <ActionIcon
            aria-label={opened ? 'Hide payment alert' : 'Show payment alert'}
            variant="subtle"
            color="gray"
            radius="xl"
            size="lg"
            onClick={toggle}
            style={{
              transform: opened ? 'rotate(0deg)' : 'rotate(180deg)',
              transition: 'transform 200ms ease',
            }}
          >
            <IconChevronDown size={18} />
          </ActionIcon>
        </Group>
      </Group>

      <Collapse in={opened}>
        <Stack gap={rem(16)} p={rem(16)}>
          <SimpleGrid cols={{ base: 1, xs: 3 }} spacing={rem(8)}>
            <Detail
              label={t('protocolReview.tabs.payment.alert.feeLabel')}
              value={feeLabel}
            />
            <Detail
              label={t('protocolReview.tabs.payment.alert.sentCountLabel')}
              value={String(alerts.length)}
            />
            <Detail
              label={t('protocolReview.tabs.payment.alert.lastSentLabel')}
              value={lastSentAt ? formatDateTime(lastSentAt) : '-'}
            />
          </SimpleGrid>

          <form onSubmit={form.onSubmit(confirmSendAlert)}>
            <Stack gap={rem(8)}>
              <Textarea
                data-testid="payment-alert-message-textarea"
                label={t('protocolReview.tabs.payment.alert.messageLabel')}
                description={t('protocolReview.tabs.payment.alert.channelHint')}
                placeholder={t(
                  'protocolReview.tabs.payment.alert.messagePlaceholder',
                )}
                minRows={3}
                autosize
                {...form.getInputProps('message')}
              />
              <Group justify="space-between" wrap="nowrap">
                <Group gap={rem(8)}>
                  <Text fz="xs" c={messageLength > 1000 ? 'red' : 'dimmed'}>
                    {messageLength}/1000
                  </Text>
                  {form.values.message !== templateMessage && (
                    <Button
                      variant="subtle"
                      size="compact-xs"
                      color="gray"
                      onClick={() =>
                        form.setFieldValue('message', templateMessage)
                      }
                    >
                      {t('protocolReview.tabs.payment.alert.useTemplate')}
                    </Button>
                  )}
                </Group>
                <Button
                  data-testid="payment-alert-send-button"
                  type="submit"
                  size="sm"
                  leftSection={<IconSend size={16} />}
                  disabled={isSendDisabled}
                  loading={sendAlertMutation.isPending}
                >
                  {t('protocolReview.tabs.payment.alert.sendButtonLabel')}
                </Button>
              </Group>
            </Stack>
          </form>

          <Divider />

          <Stack gap={rem(8)}>
            <Group justify="space-between" align="center" wrap="nowrap">
              <Text fz="xs" fw={700} c="dark.7">
                {t('protocolReview.tabs.payment.alert.historyTitle')}
              </Text>
              {alerts.length > 3 && (
                <Button
                  variant="subtle"
                  color="gray"
                  size="compact-xs"
                  onClick={() => setShowAllHistory((prev) => !prev)}
                  aria-label={
                    showAllHistory
                      ? 'Show less payment history'
                      : 'Show more payment history'
                  }
                >
                  {showAllHistory ? 'Show less' : `Show all (${alerts.length})`}
                </Button>
              )}
            </Group>

            {historyQuery.isPending ? (
              <Flex justify="center" py={rem(12)}>
                <Loader size="sm" />
              </Flex>
            ) : alerts.length === 0 ? (
              <Text
                data-testid="payment-alert-empty-history"
                fz="xs"
                c="dimmed"
              >
                {t('protocolReview.tabs.payment.alert.emptyHistoryMessage')}
              </Text>
            ) : (
              <Paper withBorder radius="md">
                {visibleAlerts.map((alert, index) => (
                  <Group
                    key={alert?.id}
                    data-testid={`payment-alert-history-item-${alert?.id}`}
                    align="flex-start"
                    justify="space-between"
                    wrap="nowrap"
                    gap={rem(12)}
                    p={rem(10)}
                    style={
                      index > 0
                        ? { borderTop: '1px solid var(--mantine-color-gray-2)' }
                        : undefined
                    }
                  >
                    <Stack gap={rem(2)} style={{ flex: 1, minWidth: 0 }}>
                      <Text fz="xs" fw={600} lineClamp={1}>
                        {alert?.title}
                      </Text>
                      {!!alert?.message && (
                        <Text fz="xs" c="dimmed" lineClamp={2}>
                          {alert.message}
                        </Text>
                      )}
                    </Stack>
                    <Stack gap={rem(4)} align="flex-end">
                      <Badge
                        size="xs"
                        variant="light"
                        tt="none"
                        color={alert?.is_read ? 'gray' : 'orange'}
                      >
                        {alert?.is_read
                          ? t('protocolReview.tabs.payment.alert.readLabel')
                          : t(
                              'protocolReview.tabs.payment.alert.unreadStatusLabel',
                            )}
                      </Badge>
                      {!!alert?.created_at && (
                        <Text
                          fz="xs"
                          c="dimmed"
                          style={{ whiteSpace: 'nowrap' }}
                        >
                          {formatDateTime(alert.created_at)}
                        </Text>
                      )}
                    </Stack>
                  </Group>
                ))}
              </Paper>
            )}
          </Stack>
        </Stack>
      </Collapse>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <Paper withBorder radius="md" p={rem(10)}>
      <Text fz="xs" c="dimmed">
        {label}
      </Text>
      <Text fz="sm" fw={600}>
        {value}
      </Text>
    </Paper>
  );
}
