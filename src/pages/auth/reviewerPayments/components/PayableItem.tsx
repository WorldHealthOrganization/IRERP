import { IReviewerPayable } from '@/interface/reviewerPayment.interface';
import { Badge, Group, Paper, Stack, Text } from '@mantine/core';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import {
  formatNpr,
  getPaymentStatusColors,
} from '../reviewerPayments.constants';

/** One payable review: protocol, cycle, dates, amount and status. */
export default function PayableItem({
  payable,
}: {
  payable: IReviewerPayable;
}) {
  const colors = getPaymentStatusColors(payable.status);
  return (
    <Paper withBorder radius="md" p="sm" data-testid={`payable-${payable.id}`}>
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Stack gap={2}>
          <Text fz="caption_l" fw={500}>
            {payable.protocol_num} · {payable.cycle_type_display}
          </Text>
          <Text fz="caption_m" c="dimmed" lineClamp={2}>
            {payable.scientific_title}
          </Text>
          <Text fz="caption_m" c="dimmed">
            Submitted {formatDate(payable.submitted_date)}
            {payable.paid_date
              ? ` · Paid ${formatDate(payable.paid_date)}`
              : ''}
          </Text>
        </Stack>
        <Stack gap={4} align="flex-end">
          <Text fz="caption_l" fw={500}>
            {formatNpr(payable.amount)}
          </Text>
          <Badge tt="none" size="sm" c={colors.c} bg={colors.bg}>
            {normalizeSnakeCase(payable.status)}
          </Badge>
        </Stack>
      </Group>
    </Paper>
  );
}
