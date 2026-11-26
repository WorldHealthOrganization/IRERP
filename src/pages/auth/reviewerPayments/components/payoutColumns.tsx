import { IReviewerPayout } from '@/interface/reviewerPayment.interface';
import { ActionIcon, Badge, Group, Stack, Text, Tooltip } from '@mantine/core';
import { IconArrowBackUp, IconReceipt } from '@tabler/icons-react';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';
import {
  formatNpr,
  getPaymentStatusColors,
  RECEIPT_STATUS,
} from '../reviewerPayments.constants';

const colHelper = createColumnHelper<IReviewerPayout>();

interface PayoutColumnsOptions {
  canPay: boolean;
  onRevert: (payout: IReviewerPayout) => void;
  /** Ask the reviewer to confirm the payment arrived */
  onRequestReceipt?: (payout: IReviewerPayout) => void;
}

export default function payoutColumns({
  canPay,
  onRevert,
  onRequestReceipt,
}: PayoutColumnsOptions) {
  const columns = [
    colHelper.accessor('reviewer_name', {
      header: 'Reviewer',
      cell: ({ getValue }) => (
        <Text fz="caption_l" fw={500} c="gray.12">
          {getValue() || '-'}
        </Text>
      ),
    }),
    colHelper.accessor('period', {
      header: 'Month',
      cell: ({ getValue }) => (
        <Text fz="caption_l">{dayjs(getValue()).format('MMM YYYY')}</Text>
      ),
    }),
    colHelper.accessor('total_amount', {
      header: 'Amount',
      cell: ({ row }) => (
        <Text fz="caption_l" fw={500}>
          {formatNpr(row.original.total_amount)} ({row.original.payable_count})
        </Text>
      ),
    }),
    colHelper.accessor('paid_date', {
      header: 'Paid On',
      cell: ({ getValue }) => (
        <Text fz="caption_l">{formatDate(getValue())}</Text>
      ),
    }),
    colHelper.accessor('payment_reference', {
      header: 'Reference',
      cell: ({ getValue }) => <Text fz="caption_l">{getValue() || '-'}</Text>,
    }),
    colHelper.accessor('paid_by_name', {
      header: 'Paid By',
      cell: ({ getValue }) => <Text fz="caption_l">{getValue() || '-'}</Text>,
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
            {row.original.revert_reason && (
              <Text fz="caption_m" c="dimmed" lineClamp={2}>
                {row.original.revert_reason}
              </Text>
            )}
          </Stack>
        );
      },
    }),
    colHelper.accessor('receipt_status', {
      header: 'Receipt',
      cell: ({ row }) => {
        const receipt = RECEIPT_STATUS[row.original.receipt_status ?? ''];
        if (!receipt) {
          return (
            <Text fz="caption_m" c="dimmed">
              Not asked
            </Text>
          );
        }
        return (
          <Stack gap={2}>
            <Badge
              tt="none"
              size="sm"
              c={receipt.c}
              bg={receipt.bg}
              w="fit-content"
            >
              {receipt.label}
            </Badge>
            {row.original.receipt_note && (
              <Text fz="caption_m" c="dimmed" lineClamp={2}>
                {row.original.receipt_note}
              </Text>
            )}
          </Stack>
        );
      },
    }),
  ] as ColumnDef<IReviewerPayout>[];

  if (!canPay) return columns;

  return [
    ...columns,
    colHelper.display({
      id: 'actions',
      header: 'Action',
      cell: ({ row }) =>
        row.original.status === 'paid' ? (
          <Group gap={4} wrap="nowrap">
            {onRequestReceipt &&
              row.original.receipt_status !== 'confirmed' && (
                <Tooltip
                  label={
                    row.original.receipt_status === 'requested'
                      ? 'Ask again to confirm receipt'
                      : 'Ask the reviewer to confirm receipt'
                  }
                  withArrow
                >
                  <ActionIcon
                    variant="subtle"
                    aria-label="Request receipt confirmation"
                    data-testid={`request-receipt-${row.original.id}`}
                    onClick={() => onRequestReceipt(row.original)}
                  >
                    <IconReceipt size={18} />
                  </ActionIcon>
                </Tooltip>
              )}
            <Tooltip label="Revert payment" withArrow>
              <ActionIcon
                variant="subtle"
                c="red"
                aria-label="Revert payment"
                data-testid={`revert-payout-${row.original.id}`}
                onClick={() => onRevert(row.original)}
              >
                <IconArrowBackUp size={18} />
              </ActionIcon>
            </Tooltip>
          </Group>
        ) : null,
    }) as ColumnDef<IReviewerPayout>,
  ];
}
