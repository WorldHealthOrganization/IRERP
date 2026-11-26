import { IIrcReviewer } from '@/interface/reviewer.interface';
import { AUTH_REVIEWER_DETAIL_ROUTE } from '@/route-names';
import {
  ActionIcon,
  Anchor,
  Badge,
  Checkbox,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { formatNpr } from '@pages/auth/reviewerPayments/reviewerPayments.constants';
import { IconEye } from '@tabler/icons-react';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import { formatDate } from '@utils/date.utils';
import { createRoutePath } from '@utils/route.utils';
import { Link } from 'react-router-dom';

const colHelper = createColumnHelper<IIrcReviewer>();

const getDetailPath = (row: IIrcReviewer) =>
  createRoutePath(
    { reviewerId: String(row.profile_id) },
    AUTH_REVIEWER_DETAIL_ROUTE,
    row.irc_id ? `irc=${row.irc_id}` : '',
  );

const countBadge = (color: string, textColor: string) =>
  function CountBadge({ getValue }: { getValue: () => unknown }) {
    return (
      <Badge circle color={color} c={textColor} size="lg">
        {Number(getValue() ?? 0)}
      </Badge>
    );
  };

export interface ReviewerPaymentColumnsOptions {
  /** Account user of the IRC: select reviewers and pay in bulk */
  canPay: boolean;
  selected: Record<string, IIrcReviewer>;
  onToggle: (row: IIrcReviewer) => void;
  onToggleAll: (rows: IIrcReviewer[], checked: boolean) => void;
}

const hasUnpaid = (row: IIrcReviewer) => (row.pending_count ?? 0) > 0;

/**
 * Reviewer list columns. With `payments` (IRC account users and secretaries)
 * the unpaid / paid amounts and bank details are added, and account users get
 * a checkbox column for the monthly bulk payment.
 */
export default function useReviewerColumns(
  payments?: ReviewerPaymentColumnsOptions,
  /** Super admin (all IRCs): no Reviewer Type, rows span IRCs */
  isSuperAdmin = false,
  navigate: (to: string) => void = () => {},
) {
  const openDetail = (row: IIrcReviewer) => {
    navigate(getDetailPath(row));
  };

  const columns = [
    colHelper.display({
      id: 'sn',
      header: 'S.N',
      cell: ({ row, table }) => {
        const { pageIndex, pageSize } = table.getState().pagination;
        return (
          <Text fz="caption_l">{pageIndex * pageSize + row.index + 1}</Text>
        );
      },
    }),
    colHelper.accessor('name', {
      header: 'Reviewer',
      cell: ({ row }) => (
        <Stack gap={0}>
          <Anchor
            component={Link}
            to={getDetailPath(row.original)}
            fz="caption_l"
            fw={500}
            data-testid={`reviewer-link-${row.original.irc_id ?? 'all'}-${row.original.profile_id}`}
          >
            {row.original.name || row.original.email || '-'}
          </Anchor>
          <Text fz="caption_m" c="dimmed">
            {row.original.email || '-'}
          </Text>
        </Stack>
      ),
    }),
    ...(isSuperAdmin
      ? []
      : [
          colHelper.accessor('is_irc_member', {
            header: 'Reviewer Type',
            cell: (info) =>
              info.getValue() ? (
                <Badge
                  size="sm"
                  variant="light"
                  c="blue.9"
                  bg="blue.1"
                  tt="none"
                >
                  IRC Member
                </Badge>
              ) : (
                <Badge
                  size="sm"
                  variant="light"
                  c="orange.9"
                  bg="orange.1"
                  tt="none"
                >
                  External
                </Badge>
              ),
          }),
        ]),
    colHelper.accessor('total_protocols', {
      header: 'Assigned',
      meta: { align: 'center' },
      cell: countBadge('dark.6', 'white'),
    }),
    colHelper.accessor('awaiting_count', {
      header: 'Awaiting Response',
      meta: { align: 'center' },
      cell: countBadge('blue.1', 'blue.8'),
    }),
    colHelper.accessor('in_progress_count', {
      header: 'In Review',
      meta: { align: 'center' },
      cell: countBadge('purple.1', 'purple.8'),
    }),
    colHelper.accessor('completed_count', {
      header: 'Completed',
      meta: { align: 'center' },
      cell: countBadge('green.1', 'green.8'),
    }),
    colHelper.accessor('declined_count', {
      header: 'Declined',
      meta: { align: 'center' },
      cell: countBadge('red.1', 'red.8'),
    }),
    colHelper.accessor('last_assigned_date', {
      header: 'Last Assigned',
      cell: (info) => (
        <Text fz="caption_l">{formatDate(info.getValue()) || '-'}</Text>
      ),
    }),
    ...(payments
      ? [
          colHelper.accessor('pending_amount', {
            header: 'Unpaid',
            cell: ({ row }) => (
              <Stack gap={0}>
                <Text fz="caption_l" fw={500} c="blue.7">
                  {formatNpr(row.original.pending_amount)}
                </Text>
                <Text fz="caption_m" c="dimmed">
                  {row.original.pending_count ?? 0} review(s)
                </Text>
              </Stack>
            ),
          }),
          colHelper.accessor('paid_amount', {
            header: 'Paid',
            cell: ({ getValue }) => (
              <Text fz="caption_l" c="green.7">
                {formatNpr(getValue())}
              </Text>
            ),
          }),
          colHelper.accessor('has_bank_details', {
            header: 'Bank Details',
            cell: ({ getValue }) =>
              getValue() ? (
                <Badge tt="none" size="sm" c="green.9" bg="green.1">
                  Added
                </Badge>
              ) : (
                <Badge tt="none" size="sm" c="orange.9" bg="orange.1">
                  Not added
                </Badge>
              ),
          }),
        ]
      : []),
    colHelper.display({
      id: 'action',
      header: 'Action',
      meta: { align: 'center' },
      cell: ({ row }) => (
        <Tooltip label="View assigned protocols" withArrow>
          <ActionIcon
            variant="subtle"
            color="dark"
            aria-label="View assigned protocols"
            data-testid={`view-reviewer-${row.original.irc_id ?? 'all'}-${row.original.profile_id}`}
            onClick={() => openDetail(row.original)}
          >
            <IconEye size={18} />
          </ActionIcon>
        </Tooltip>
      ),
    }),
  ] as ColumnDef<IIrcReviewer>[];

  if (!payments?.canPay) return columns;

  const { selected, onToggle, onToggleAll } = payments;
  const selectColumn = colHelper.display({
    id: 'select',
    header: ({ table }) => {
      const rows = table
        .getRowModel()
        .rows.map((r) => r.original)
        .filter(hasUnpaid);
      const count = rows.filter((r) => selected[String(r.profile_id)]).length;
      return (
        <Checkbox
          size="xs"
          aria-label="Select all reviewers"
          disabled={!rows.length}
          checked={!!rows.length && count === rows.length}
          indeterminate={count > 0 && count < rows.length}
          onChange={(event) => onToggleAll(rows, event.currentTarget.checked)}
        />
      );
    },
    cell: ({ row }) => (
      <Checkbox
        size="xs"
        aria-label={`Select ${row.original.name}`}
        data-testid={`select-reviewer-${row.original.profile_id}`}
        disabled={!hasUnpaid(row.original)}
        checked={!!selected[String(row.original.profile_id)]}
        onChange={() => onToggle(row.original)}
      />
    ),
  }) as ColumnDef<IIrcReviewer>;

  return [selectColumn, ...columns];
}
