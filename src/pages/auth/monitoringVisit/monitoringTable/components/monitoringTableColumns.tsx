import ExpandableText from '@components/ExpandableText/expandableText';
import { Badge, rem, Text } from '@mantine/core';
import ProtocolActionsMenu from '@pages/auth/meetings/components/protocolActionsMenu';
import { MeetingDetailsResponse } from '@pages/auth/meetings/meeting.interface';
import { createColumnHelper } from '@tanstack/react-table';
import dayjs from 'dayjs';

export default function monitoringTableColumns() {
  const monitoringColumnHelper = createColumnHelper<MeetingDetailsResponse>();
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;

  type status = 'completed' | 'scheduled' | 'cancelled';

  function getBadgeStatusColor(status: status) {
    switch (status) {
      case 'completed':
        return 'green.9';
      case 'scheduled':
        return 'purple.9';
      default:
        return 'gray.9';
    }
  }

  function getBadgeStatusBgColor(status: status) {
    switch (status) {
      case 'completed':
        return 'green.1';
      case 'scheduled':
        return 'purple.1';
      default:
        return 'gray.1';
    }
  }

  return [
    monitoringColumnHelper.accessor('meeting_number', {
      header: 'Visit Number',
      enableSorting: true,
      cell: ({ row }) => (
        <Text fz="caption_l" maw={rem(230)} c="black">
          {row.original?.meeting_number ?? '-'}
        </Text>
      ),
    }),

    monitoringColumnHelper.accessor('title', {
      header: 'Visit Title',
      enableSorting: true,
      cell: ({ row }) => {
        const text = row.original?.title || '-';

        return <ExpandableText characterLimit={55} width={240} text={text} />;
      },
    }),

    monitoringColumnHelper.accessor('location', {
      header: 'Location',
      cell: ({ row }) => {
        const location = row.original.location;
        return (
          <ExpandableText characterLimit={55} width={240} text={location} />
        );
      },
    }),
    monitoringColumnHelper.accessor('meeting_date', {
      header: 'Visit Date',
      cell: ({ row }) => {
        if (!row.original?.meeting_date || !row.original?.meeting_time) {
          return (
            <Text fz="caption_l" maw={rem(230)} c="black">
              -
            </Text>
          );
        }
        return (
          <Text fz="caption_l" maw={rem(230)} c="black">
            {row.original?.meeting_date
              ? dayjs(row.original?.meeting_date).format(dateFormat)
              : ''}
          </Text>
        );
      },
    }),
    monitoringColumnHelper.accessor('created_by.fullname', {
      header: 'Scheduled By',
      cell: ({ row }) => (
        <Text fz="caption_l" maw={rem(230)} c="black">
          {row.original?.created_by.fullname ?? '-'}
        </Text>
      ),
    }),
    monitoringColumnHelper.accessor('status', {
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <Badge
            tt="none"
            c={getBadgeStatusColor(status as status)}
            bg={getBadgeStatusBgColor(status as status)}
          >
            {row.original.status.charAt(0).toUpperCase() +
              row.original.status.slice(1)}
          </Badge>
        );
      },
    }),

    monitoringColumnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <ProtocolActionsMenu
          id={String(row.original.id)}
          protocolType="monitoring"
          status={row.original.status}
          referenceName={row.original?.title}
        />
      ),
    }),
  ];
}
