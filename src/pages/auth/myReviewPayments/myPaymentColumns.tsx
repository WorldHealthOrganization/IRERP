import { IReviewerPayable } from '@/interface/reviewerPayment.interface';
import ProtocolSummaryCell from '@components/ProtocolTable/components/ProtocolSummaryCell';
import { Badge, Button, Group, Stack, Text } from '@mantine/core';
import { openRespondReceiptModal } from '@pages/auth/conversations/components/RespondReceiptModal';
import {
  formatNpr,
  getPaymentStatusColors,
  RECEIPT_STATUS,
} from '@pages/auth/reviewerPayments/reviewerPayments.constants';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

const colHelper = createColumnHelper<IReviewerPayable>();

export default function myPaymentColumns() {
  return [
    colHelper.accessor('protocol_num', {
      header: 'Protocol',
      meta: { sticky: { left: 0 } },
      cell: ({ row }) => (
        <ProtocolSummaryCell
          protocol={row.original}
          title={row.original.scientific_title}
        />
      ),
    }),
    colHelper.accessor('cycle_type_display', {
      header: 'Review',
      cell: ({ getValue }) => <Text fz="caption_l">{getValue()}</Text>,
    }),
    colHelper.accessor('irc_name', {
      header: 'IRC',
      cell: ({ getValue }) => <Text fz="caption_l">{getValue()}</Text>,
    }),
    colHelper.accessor('submitted_date', {
      header: 'Submitted',
      cell: ({ getValue }) => (
        <Text fz="caption_l">{formatDate(getValue())}</Text>
      ),
    }),
    colHelper.accessor('amount', {
      header: 'Amount',
      cell: ({ getValue }) => (
        <Text fz="caption_l" fw={500}>
          {formatNpr(getValue())}
        </Text>
      ),
    }),
    colHelper.accessor('status', {
      header: 'Status',
      cell: ({ row }) => {
        const colors = getPaymentStatusColors(row.original.status);
        return (
          <Stack gap={2}>
            <Badge
              tt="none"
              size="sm"
              c={colors.c}
              bg={colors.bg}
              w="fit-content"
            >
              {normalizeSnakeCase(row.original.status)}
            </Badge>
            {row.original.paid_date && (
              <Text fz="caption_m" c="dimmed">
                {formatDate(row.original.paid_date)}
                {row.original.payment_reference
                  ? ` · ${row.original.payment_reference}`
                  : ''}
              </Text>
            )}
            {RECEIPT_STATUS[row.original.receipt_status ?? ''] &&
              row.original.receipt_status !== 'requested' && (
                <Badge
                  tt="none"
                  size="xs"
                  w="fit-content"
                  c={RECEIPT_STATUS[row.original.receipt_status ?? ''].c}
                  bg={RECEIPT_STATUS[row.original.receipt_status ?? ''].bg}
                >
                  {RECEIPT_STATUS[row.original.receipt_status ?? ''].label}
                </Badge>
              )}
            {row.original.receipt_status === 'requested' &&
              row.original.payout && (
                <Group gap={4} wrap="nowrap">
                  <Button
                    size="compact-xs"
                    radius="md"
                    data-testid={`confirm-receipt-row-${row.original.id}`}
                    onClick={() =>
                      openRespondReceiptModal(row.original.payout as ID, true)
                    }
                  >
                    Confirm received
                  </Button>
                  <Button
                    size="compact-xs"
                    radius="md"
                    variant="subtle"
                    color="red"
                    onClick={() =>
                      openRespondReceiptModal(row.original.payout as ID, false)
                    }
                  >
                    Report problem
                  </Button>
                </Group>
              )}
          </Stack>
        );
      },
    }),
  ] as ColumnDef<IReviewerPayable>[];
}
