import { PROTOCOL_STATUS } from '@/constants/protocols';
import { IProtocolListItem } from '@/interface/protocol.interface';
import ExpandableText from '@components/ExpandableText/expandableText';
import HoverText from '@components/ProtocolTable/components/HoverText';
import PiCell from '@components/ProtocolTable/components/PiCell';
import ProtocolSummaryCell from '@components/ProtocolTable/components/ProtocolSummaryCell';
import { ProtocolTableStage } from '@components/ProtocolTable/types/protocolStatusTypes';
import {
  getStageBadgeBgColor,
  getStageBadgeColor,
} from '@components/ProtocolTable/utils/getBadgeColor';
import { Badge, Box, Flex, rem, Text } from '@mantine/core';
import { createColumnHelper } from '@tanstack/react-table';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import dayjs from 'dayjs';
import { useLocation } from 'react-router-dom';
const columnHelper = createColumnHelper<IProtocolListItem>();

const dateFormat = import.meta.env.VITE_DATE_FORMAT;

function ProtocolIdCell({ protocol }: { protocol: IProtocolListItem }) {
  const location = useLocation();
  return (
    <ProtocolSummaryCell
      protocol={protocol}
      title={protocol.scientific_title}
      link={{
        to: getProtocolViewRoute(protocol),
        state: { from: location.pathname + location.search },
        testId: `protocol-link-${protocol.id}`,
      }}
    />
  );
}

// ID, submission (request) type, scientific title and protocol (study) type
const protocolIdCol = columnHelper.accessor('protocol_num', {
  id: 'protocolIdCol',
  header: 'Protocol',
  enableSorting: true,
  meta: { sticky: { left: 0 } },
  cell: ({ row }) => <ProtocolIdCell protocol={row.original} />,
});

const assignedIrcCol = columnHelper.accessor('irc', {
  id: 'assignedIrcCol',
  header: 'Assigned IRC',
  cell: ({ row }) => (
    <Text fz="caption_l" maw={rem(230)} c="black">
      {row.original?.irc ?? '-'}
    </Text>
  ),
});

const publicTitleCol = columnHelper.accessor('public_title', {
  id: 'publicTitleCol',
  header: 'Public Title',
  enableSorting: true,
  cell: ({ row }) => <HoverText text={row.original?.public_title} />,
});

const piCol = columnHelper.accessor('primary_investigators', {
  id: 'piCol',
  header: 'Principal investigator',
  cell: ({ row }) => (
    <PiCell investigators={row.original.primary_investigators} />
  ),
});

const reviewTypeCol = columnHelper.accessor('review_type', {
  id: 'reviewTypeCol',
  header: 'Review Type',
  enableSorting: true,

  cell: ({ row }) => (
    <Text fz="caption_l" maw={rem(230)} c="black">
      {normalizeSnakeCase(row.original?.review_type) ?? '-'}
    </Text>
  ),
});
const approvalStageCol = columnHelper.accessor('approval_stage', {
  id: 'approvalStageCol',
  header: 'Approval Stage',
  cell: ({ row }) => (
    <Text fz="caption_l" maw={rem(230)} c="black">
      {row.original?.approval_stage ?? '-'}
    </Text>
  ),
});

const approvalDateCol = columnHelper.accessor('approved_on', {
  id: 'approvalDateCol',
  header: 'Approval Date',
  cell: ({ row }) => {
    return (
      <Text fz="caption_l" maw={rem(230)} c="black">
        {!!row.original?.approved_on &&
        dayjs(row.original?.approved_on).isValid()
          ? dayjs(row.original?.approved_on).format(dateFormat)
          : '-'}
      </Text>
    );
  },
});

const submissionDateCol = columnHelper.accessor('submission_date', {
  id: 'submissionDateCol',
  header: 'Submission date',
  enableSorting: true,

  cell: ({ row }) => (
    <Text fz="caption_l" maw={rem(230)} c="black">
      {!!row.original?.submission_date &&
      dayjs(row.original?.submission_date).isValid()
        ? dayjs(row.original?.submission_date).format(dateFormat)
        : '-'}
    </Text>
  ),
});

const researchTimelineCol = columnHelper.display({
  id: 'researchTimelineCol',
  header: 'Research Timeline',

  cell: ({
    row: {
      original: {
        research_timeline: {
          enrollment_start_date,
          enrollment_completion_date,
          study_completion_date,
        },
      },
    },
  }) => {
    const formatDate = (date: string | null | undefined) =>
      date && dayjs(date).isValid() ? dayjs(date).format(dateFormat) : null;

    const enrollmentStart = formatDate(enrollment_start_date);
    const enrollmentCompletion = formatDate(enrollment_completion_date);
    const studyCompletion = formatDate(study_completion_date);

    const pills = [
      {
        label: 'Enroll Start',
        date: enrollmentStart,
        key: 'start',
      },
      {
        label: 'Enroll End',
        date: enrollmentCompletion,
        key: 'end',
      },
      {
        label: 'Study Completed',
        date: studyCompletion,
        key: 'study',
      },
    ];

    return (
      <Box maw={rem(230)}>
        <Flex wrap="wrap" gap={4} align="center">
          {pills.map((pill) => (
            <Text
              key={pill.key}
              fz="caption_m"
              c={pill.date ? 'black' : 'dimmed'}
            >
              {`- ${pill.label}: ${pill.date || '—'}`}
            </Text>
          ))}
        </Flex>
      </Box>
    );
  },
});

const statusCol = columnHelper.accessor('status', {
  id: 'statusCol',
  header: 'Status',
  cell: ({ row }) => {
    const status = row.original.status;
    return (
      <Badge size="sm" variant="light" tt="none">
        {normalizeSnakeCase(status)}
      </Badge>
    );
  },
});

const inactiveDateCol = columnHelper.accessor('inactivation_date', {
  id: 'inactiveDateCol',
  header: 'Inactive Date',
  cell: ({ row }) => (
    <Text fz="caption_l" maw={rem(230)} c="black">
      {!!row.original?.inactivation_date &&
      dayjs(row.original?.inactivation_date).isValid()
        ? dayjs(row.original?.inactivation_date).format(dateFormat)
        : '-'}
    </Text>
  ),
});

const completedDateCol = columnHelper.accessor('study_completion_date', {
  id: 'completedDateCol',
  header: 'Completed Date',
  cell: ({ row }) => (
    <Text fz="caption_l" maw={rem(230)} c="black">
      {!!row.original?.study_completion_date &&
      dayjs(row.original?.study_completion_date).isValid()
        ? dayjs(row.original?.study_completion_date).format(dateFormat)
        : '-'}
    </Text>
  ),
});

const stageCol = columnHelper.accessor('stage', {
  id: 'stageCol',
  header: 'Stage',
  cell: ({ row }) => {
    const { stage, status } = row.original;
    if (
      [PROTOCOL_STATUS.DRAFT, PROTOCOL_STATUS.APPROVED].includes(
        status as PROTOCOL_STATUS,
      )
    )
      return '-';
    return stage ? (
      <Badge
        size="sm"
        variant="light"
        c={getStageBadgeColor(stage as ProtocolTableStage)}
        bg={getStageBadgeBgColor(stage as ProtocolTableStage)}
        tt="none"
      >
        {normalizeSnakeCase(stage)}
      </Badge>
    ) : (
      '-'
    );
  },
});

const researchDomainCol = columnHelper.accessor('research_domain', {
  id: 'researchDomainCol',
  header: 'Research Domain',
  cell: ({ row }) => {
    return (
      <ExpandableText
        characterLimit={55}
        width={240}
        text={row.original.research_domain?.join(', ')}
      />
    );
  },
});

const researchAreaCol = columnHelper.accessor('research_area', {
  id: 'researchAreaCol',
  header: 'Research Area',
  cell: ({ row }) => (
    <HoverText text={row.original.research_area?.join(', ')} />
  ),
});

const siteIrcCol = columnHelper.accessor('site_ircs', {
  id: 'siteIrcCol',
  header: 'Site IRC',
  cell: ({ row }) => {
    return Array.isArray(row.original.site_ircs) &&
      row.original.site_ircs.every(Boolean) ? (
      <ExpandableText
        characterLimit={55}
        width={240}
        text={row.original.site_ircs?.join(', ')}
      />
    ) : (
      '-'
    );
  },
});

const selfFundedCol = columnHelper.accessor('is_self_sponsored', {
  id: 'selfFundedCol',
  header: 'Self Funded',
  cell: ({ row }) => {
    return row.original.is_self_sponsored ? 'Yes' : 'No';
  },
});

const sponsorCol = columnHelper.accessor('sponsors', {
  id: 'sponsorCol',
  header: 'Sponsor',
  cell: ({
    row: {
      original: { sponsors },
    },
  }) => {
    return sponsors ? (
      <ExpandableText characterLimit={55} width={240} text={sponsors} />
    ) : (
      '-'
    );
  },
});

const paymentCol = columnHelper.accessor('payment_status', {
  id: 'paymentCol',
  header: 'Payment',
  cell: ({
    row: {
      original: { payment_status },
    },
  }) => {
    return payment_status ? normalizeSnakeCase(payment_status) : '-';
  },
});

const rejectedDateCol = columnHelper.accessor('rejected_date', {
  id: 'rejectedDateCol',
  header: 'Rejected Date',
  cell: ({ row }) => (
    <Text fz="caption_l" c="black">
      {!!row.original?.rejected_date &&
      dayjs(row.original?.rejected_date).isValid()
        ? dayjs(row.original?.rejected_date).format(dateFormat)
        : '-'}
    </Text>
  ),
});

const withdrawnDateCol = columnHelper.accessor('inactive_date', {
  id: 'withdrawnDateCol',
  header: 'Withdrawn Date',
  cell: ({ row }) => (
    <Text fz="caption_l" c="black">
      {!!row.original?.inactive_date &&
      dayjs(row.original?.inactive_date).isValid()
        ? dayjs(row.original?.inactive_date).format(dateFormat)
        : '-'}
    </Text>
  ),
});

const amendmentCol = columnHelper.accessor('is_amendment', {
  id: 'amendmentCol',
  header: 'Is Amendment',
  cell: ({ row }) => {
    const isAmendment = row.original.is_amendment;
    return (
      <Text fz="caption_l" c="black">
        {isAmendment ? 'Yes' : 'No'}
      </Text>
    );
  },
});

export const columns = {
  protocolIdCol,
  publicTitleCol,
  researchDomainCol,
  researchAreaCol,
  researchTimelineCol,
  assignedIrcCol,
  reviewTypeCol,
  statusCol,
  stageCol,
  amendmentCol,
  submissionDateCol,
  siteIrcCol,
  selfFundedCol,
  sponsorCol,
  paymentCol,
  piCol,
  approvalStageCol,
  approvalDateCol,
  inactiveDateCol,
  completedDateCol,
  rejectedDateCol,
  withdrawnDateCol,
};

export const columnVisibility = {
  ...Object.fromEntries(Object.entries(columns).map(([key]) => [key, false])),
  protocolIdCol: true,
  researchAreaCol: true,
  piCol: true,
  paymentCol: true,
  sponsorCol: true,
  researchTimelineCol: true,
  submissionDateCol: true,
};

export const columnSelector = {
  label: 'Select Columns',
  pick: Object.keys(columns),
  defaultColumns: ['protocolIdCol'],
};

export function createMasterTableColumns() {
  return Object.values(columns);
}
