import { IProtocolListItem } from '@/interface/protocol.interface';
import NextActionCell from '@components/ProtocolTable/components/NextActionCell';
import PiCell from '@components/ProtocolTable/components/PiCell';
import ProtocolSummaryCell from '@components/ProtocolTable/components/ProtocolSummaryCell';
import ReviewProgressCell from '@components/ProtocolTable/components/ReviewProgressCell';
import TableActions from '@components/ProtocolTable/components/TableActions';
import { Badge, Group, rem, Stack, Text, Tooltip } from '@mantine/core';
import { IconLock } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import { useLocation, useNavigate } from 'react-router-dom';
const SERIAL_NO_WIDTH = 52;

function Restricted({ label, testId }: { label: string; testId: string }) {
  return (
    <Tooltip label={label} multiline w={rem(240)} withArrow>
      <Group gap={4} wrap="nowrap" data-testid={testId}>
        <IconLock size={13} color="var(--mantine-color-gray-6)" />
        <Text fz="xs" c="dimmed">
          Restricted
        </Text>
      </Group>
    </Tooltip>
  );
}

export default function useAssignedProtocolTableColumns() {
  const navigate = useNavigate();
  const location = useLocation();
  const protocolColumnHelper = createColumnHelper<IProtocolListItem>();

  return [
    protocolColumnHelper.display({
      id: 'serial_no',
      header: 'S.N.',
      // S.N. and Protocol stay in view while the table scrolls sideways
      meta: { sticky: { left: 0, width: SERIAL_NO_WIDTH } },
      cell: ({ row, table }) => {
        const { pageIndex, pageSize } = table.getState().pagination;
        return (
          <Text fz="caption_l" c="gray.7" fw={500}>
            {pageIndex * pageSize + row.index + 1}
          </Text>
        );
      },
    }),

    protocolColumnHelper.accessor('protocol_num', {
      id: 'protocol_num',
      header: 'Protocol',
      enableSorting: true,
      meta: { sticky: { left: SERIAL_NO_WIDTH } },
      cell: ({ row }) => (
        <ProtocolSummaryCell
          protocol={row.original}
          title={row.original.public_title}
          onOpen={() =>
            navigate(getProtocolViewRoute(row.original), {
              state: {
                from: location.pathname + location.search,
              },
            })
          }
        />
      ),
    }),

    protocolColumnHelper.accessor('irc', {
      header: 'Assigned IRC',
      cell: ({ row }) => (
        <Stack gap={rem(4)} align="flex-start">
          <Text fz="caption_l" maw={rem(230)} c="black">
            {row.original?.irc ?? '-'}
          </Text>
          {row.original.assigned_as === 'acting_secretary' && (
            <Badge size="sm" variant="light" color="blue" tt="none">
              Acting secretary (COI)
            </Badge>
          )}
        </Stack>
      ),
    }),
    protocolColumnHelper.accessor('assigned_date', {
      header: 'Assigned Date',
      cell: ({ row }) => (
        <Text fz="caption_l" maw={rem(230)} c="black">
          {formatDate(row.original?.assigned_date) ?? '-'}
        </Text>
      ),
    }),
    protocolColumnHelper.accessor('deadline', {
      header: 'Deadline',
      cell: ({ row }) => (
        <Text fz="caption_l" c={row.original?.deadline ? 'black' : 'dimmed'}>
          {formatDate(row.original?.deadline) || '-'}
        </Text>
      ),
    }),
    protocolColumnHelper.accessor('primary_investigators', {
      header: 'Principal investigator',
      cell: ({ row }) =>
        // The reviewer may not be allowed to see the research team
        row.original.can_view_research_team === false ? (
          <Restricted
            label="Research team details are not shared with you for this review"
            testId="pi-restricted"
          />
        ) : (
          <PiCell investigators={row.original.primary_investigators} />
        ),
    }),
    protocolColumnHelper.accessor('review_type', {
      header: 'Review Type',
      enableSorting: true,

      cell: ({
        row: {
          original: { review_type },
        },
      }) => (
        <Text fz="caption_l" maw={rem(230)} c="black">
          {review_type ? normalizeSnakeCase(review_type) : '-'}
        </Text>
      ),
    }),

    protocolColumnHelper.display({
      id: 'next_action',
      header: 'Next Action',
      cell: ({ row }) => (
        <NextActionCell nextAction={row.original.next_action} />
      ),
    }),
    protocolColumnHelper.display({
      id: 'review_progress',
      header: 'Reviews',
      cell: ({ row }) =>
        // Only the secretariat sees the other reviewers' progress
        row.original.assigned_as === 'assistant_secretary' ||
        row.original.assigned_as === 'acting_secretary' ? (
          <ReviewProgressCell progress={row.original.review_progress} />
        ) : (
          <Restricted
            label="Other reviews are only shared with the secretariat"
            testId="reviews-restricted"
          />
        ),
    }),

    protocolColumnHelper.display({
      id: 'actions',
      cell: ({ row }) => {
        return <TableActions protocol={row.original} />;
      },
    }),
  ];
}
