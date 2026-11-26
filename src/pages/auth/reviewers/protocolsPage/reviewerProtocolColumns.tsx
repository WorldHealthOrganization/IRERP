import { IIrcReviewerProtocol } from '@/interface/reviewer.interface';
import ExpandableText from '@components/ExpandableText/expandableText';
import ProtocolSummaryCell from '@components/ProtocolTable/components/ProtocolSummaryCell';
import { PROTOCOL_STATUS } from '@/constants/protocols';
import { ActionIcon, Badge, Stack, Text, Tooltip } from '@mantine/core';
import { IconEye } from '@tabler/icons-react';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import { Link } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { formatNpr } from '@pages/auth/reviewerPayments/reviewerPayments.constants';
import { getStatusBadgeColors } from '../reviewers.constants';

const colHelper = createColumnHelper<IIrcReviewerProtocol>();

const SERIAL_NO_WIDTH = 52;

function StatusBadge({ status }: { status?: string | null }) {
  if (!status) return <Text fz="caption_l">-</Text>;
  const { c, bg } = getStatusBadgeColors(status);
  return (
    <Badge size="sm" variant="light" c={c} bg={bg} tt="none">
      {normalizeSnakeCase(status)}
    </Badge>
  );
}

function DateCell({ value }: { value?: string | null }) {
  return <Text fz="caption_l">{formatDate(value) || '-'}</Text>;
}

/** Protocols assigned to a reviewer. The IRC column is only for super admin (all IRCs). */
export interface ProtocolLinkOptions {
  /** Whether the user (IRC secretary) may open this protocol */
  canOpen: (row: IIrcReviewerProtocol) => boolean;
  /** The current list (path + query): the protocol page's Back returns here */
  from: string;
}

const protocolViewPath = (row: IIrcReviewerProtocol) =>
  getProtocolViewRoute({
    id: String(row.protocol_id),
    status: row.protocol_status as PROTOCOL_STATUS,
  });

export default function reviewerProtocolColumns(
  showIrc = false,
  /** Paid / unpaid column (IRC account users and secretaries) */
  showPayment = false,
  /** Open protocol details (IRC secretary / secretary admin) */
  protocolLink?: ProtocolLinkOptions,
) {
  const canOpen = (row: IIrcReviewerProtocol) => !!protocolLink?.canOpen(row);

  return [
    colHelper.display({
      id: 'sn',
      header: 'S.N',
      meta: { sticky: { left: 0, width: SERIAL_NO_WIDTH } },
      cell: ({ row, table }) => {
        const { pageIndex, pageSize } = table.getState().pagination;
        return (
          <Text fz="caption_l">{pageIndex * pageSize + row.index + 1}</Text>
        );
      },
    }),
    colHelper.accessor('protocol_num', {
      header: 'Protocol',
      meta: { sticky: { left: SERIAL_NO_WIDTH } },
      cell: ({ row }) => (
        <ProtocolSummaryCell
          protocol={row.original}
          title={row.original.scientific_title}
          link={
            canOpen(row.original)
              ? {
                  to: protocolViewPath(row.original),
                  state: { from: protocolLink?.from },
                  testId: `protocol-link-${row.original.id}`,
                }
              : undefined
          }
        />
      ),
    }),
    ...(showIrc
      ? [
          colHelper.accessor('irc_name', {
            header: 'IRC',
            cell: (info) => (
              <ExpandableText
                characterLimit={35}
                width={200}
                text={info.getValue()}
                textProps={{ fz: 'caption_l' }}
              />
            ),
          }),
        ]
      : []),
    colHelper.accessor('protocol_status', {
      header: 'Protocol Status',
      cell: (info) => <StatusBadge status={info.getValue()} />,
    }),
    colHelper.accessor('reviewer_status', {
      header: 'Reviewer Status',
      cell: (info) => <StatusBadge status={info.getValue()} />,
    }),
    colHelper.accessor('review_status', {
      header: 'Review',
      cell: (info) => <StatusBadge status={info.getValue()} />,
    }),
    colHelper.accessor('reviewer_decision', {
      header: 'Decision',
      cell: (info) => (
        <Text fz="caption_l">
          {info.getValue()
            ? normalizeSnakeCase(info.getValue() as string)
            : '-'}
        </Text>
      ),
    }),
    colHelper.accessor('assigned_date', {
      header: 'Assigned',
      cell: (info) => <DateCell value={info.getValue()} />,
    }),
    colHelper.accessor('deadline', {
      header: 'Deadline',
      cell: (info) => <DateCell value={info.getValue()} />,
    }),
    colHelper.accessor('review_submitted_date', {
      header: 'Review Submitted',
      cell: (info) => <DateCell value={info.getValue()} />,
    }),
    ...(showPayment
      ? [
          colHelper.accessor('payment_state', {
            header: 'Payment',
            cell: ({ row }) => {
              const { payment_state, payment_amount, payment_paid_date } =
                row.original;
              if (!payment_state) return <Text fz="caption_l">-</Text>;
              const paid = payment_state === 'paid';
              return (
                <Stack gap={0}>
                  <Badge
                    size="sm"
                    variant="light"
                    tt="none"
                    w="fit-content"
                    c={paid ? 'green.9' : 'blue.9'}
                    bg={paid ? 'green.1' : 'blue.1'}
                    data-testid={`payment-${row.original.id}`}
                  >
                    {paid ? 'Paid' : 'Unpaid'}
                  </Badge>
                  <Text fz="caption_m" c="dimmed">
                    {formatNpr(payment_amount)}
                    {paid && payment_paid_date
                      ? ` · ${formatDate(payment_paid_date)}`
                      : ''}
                  </Text>
                </Stack>
              );
            },
          }),
        ]
      : []),
    ...(protocolLink
      ? [
          colHelper.display({
            id: 'action',
            header: 'Action',
            meta: { align: 'center' },
            cell: ({ row }) =>
              canOpen(row.original) ? (
                <Tooltip label="View protocol" withArrow>
                  <ActionIcon
                    component={Link}
                    to={protocolViewPath(row.original)}
                    state={{ from: protocolLink.from }}
                    variant="subtle"
                    color="dark"
                    aria-label="View protocol"
                    data-testid={`view-protocol-${row.original.id}`}
                  >
                    <IconEye size={18} />
                  </ActionIcon>
                </Tooltip>
              ) : null,
          }),
        ]
      : []),
  ];
}
