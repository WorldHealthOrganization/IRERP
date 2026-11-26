import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { IProtocolListItem } from '@/interface/protocol.interface';
import {
  AUTH_REVIEWER_DETAIL_ROUTE,
  PROTOCOL_SUBMISSION_FORM_ROUTE,
} from '@/route-names';
import { Badge, rem, Stack, Text } from '@mantine/core';
import { createColumnHelper } from '@tanstack/react-table';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { getProtocolViewRoute } from '@utils/protocol.utils';
import { createRoutePath } from '@utils/route.utils';
import spreadOnCondition from '@utils/spreadOnCondition';
import dayjs from 'dayjs';
import { useLocation, useNavigate } from 'react-router-dom';
import HoverText from './components/HoverText';
import NextActionCell from './components/NextActionCell';
import PiCell from './components/PiCell';
import ProtocolSummaryCell from './components/ProtocolSummaryCell';
import ReviewProgressCell from './components/ReviewProgressCell';
import TableActions from './components/TableActions';
import {
  ProtocolTableBadgeStatus,
  ProtocolTableStage,
} from './types/protocolStatusTypes';
import {
  getBadgeBgColor,
  getBadgeColor,
  getStageBadgeBgColor,
  getStageBadgeColor,
} from './utils/getBadgeColor';

export type IStatus =
  | 'all'
  | 'draft'
  | 'pending_initial_screening'
  | 'pending_approval'
  | 'initial_screening'
  | 'under_initial_screening'
  | 'under_review'
  | 'completed'
  | 'approved'
  | 'in_progress'
  | 'incomplete'
  | 'resubmission_requested'
  | 'shared'
  | 'inactive'
  | 'new_submission';

interface ProtocolTableOptions {
  individualProtocol: boolean;
  status: IStatus;
  tab?: string;
  stage?: string;
  /**
   * IRC secretary / secretary admin / admin view: Next Action takes the place
   * of Stage and Reviews the place of Assigned To; other columns are unchanged.
   */
  showNextAction?: boolean;
  /** The list's IRC: the Reviews column links reviewers to their details page */
  ircId?: string;
}

const SERIAL_NO_WIDTH = 52;

// Tabs that each hold a single status, so a Status column would repeat it
const STATUS_NAMED_BY_TAB: string[] = [
  'new_submission',
  'initial_screening',
  'under_initial_screening',
  'under_review',
  'approved',
  'completed',
];

export default function useProtocolTableColumns({
  individualProtocol = false,
  status,
  tab,
  stage,
  showNextAction = false,
  ircId,
}: ProtocolTableOptions) {
  const navigate = useNavigate();
  const location = useLocation();
  const protocolColumnHelper = createColumnHelper<IProtocolListItem>();
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;

  const handleDraftButton = (id: string) => {
    const draftPath = createRoutePath(
      {
        type: PROTOCOL_FORM_SUBMISSION_TYPE.INITIAL,
        step: PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
        id: id || '',
      },
      PROTOCOL_SUBMISSION_FORM_ROUTE,
    );
    navigate(draftPath);
  };

  // ─── Shared columns (used across multiple tabs) ───────────────────────

  const openProtocol = (protocol: IProtocolListItem) =>
    protocol.status === PROTOCOL_STATUS.DRAFT
      ? handleDraftButton(protocol.id as string)
      : navigate(getProtocolViewRoute(protocol), {
          state: { from: location.pathname + location.search },
        });

  // ID, submission type, title and protocol type in one column
  const protocolSummaryColumn = protocolColumnHelper.accessor('protocol_num', {
    id: 'protocol_num',
    header: 'Protocol',
    enableSorting: true,
    meta: { sticky: { left: SERIAL_NO_WIDTH } },
    cell: ({ row }) => {
      const protocol = row.original;
      return (
        <ProtocolSummaryCell
          protocol={protocol}
          title={protocol.scientific_title}
          onOpen={() => openProtocol(protocol)}
          tags={
            protocol.protocol_type === 'Interventional' &&
            protocol.is_clinical_trial && (
              <Badge
                size="xs"
                radius="sm"
                tt="none"
                fw={500}
                c="green.8"
                bg="green.1"
                px={6}
              >
                Clinical Trial
              </Badge>
            )
          }
        />
      );
    },
  });

  const reviewTypeColumn = protocolColumnHelper.accessor('review_type', {
    header: 'Review Type',
    enableSorting: true,
    cell: ({ row }) => (
      <Text fz="caption_l" maw={rem(230)} c="black">
        {normalizeSnakeCase(row.original?.review_type) ?? '-'}
      </Text>
    ),
  });

  const submissionDateColumn = protocolColumnHelper.accessor(
    'submission_date',
    {
      header: 'Submission date',
      enableSorting: true,
      cell: ({ row }) => (
        <Text fz="caption_l" maw={rem(230)} c="black">
          {dayjs(row.original?.submission_date).isValid()
            ? dayjs(row.original?.submission_date).format(dateFormat)
            : '-'}
        </Text>
      ),
    },
  );

  const statusBadgeColumn = protocolColumnHelper.accessor('status', {
    header: 'Status',
    cell: ({ row }) => {
      const protocolStatus = row.original.status;
      return (
        <Badge
          size="sm"
          variant="light"
          c={getBadgeColor(protocolStatus as ProtocolTableBadgeStatus)}
          bg={getBadgeBgColor(protocolStatus as ProtocolTableBadgeStatus)}
          tt="none"
        >
          {normalizeSnakeCase(protocolStatus)}
        </Badge>
      );
    },
  });

  const actionsColumn = protocolColumnHelper.display({
    id: 'actions',
    cell: ({ row }) => <TableActions protocol={row.original} />,
  });

  // ─── 'all' tab columns ────────────────────────────────────────────────

  const serialNoColumn = protocolColumnHelper.display({
    id: 'serial_no',
    header: 'S.N.',
    // S.N. and Protocol stay in view while the table scrolls sideways
    meta: { sticky: { left: 0, width: SERIAL_NO_WIDTH } },
    cell: ({ row }) => (
      <Text fz="caption_l" c="gray.7" fw={500}>
        {row.index + 1}
      </Text>
    ),
  });

  const piEnhancedColumn = protocolColumnHelper.accessor(
    'primary_investigators',
    {
      id: 'primary_investigators_enhanced',
      header: 'Principal investigator',
      cell: ({ row }) => (
        <PiCell investigators={row.original.primary_investigators} />
      ),
    },
  );

  const paymentStatusColumn = protocolColumnHelper.display({
    id: 'payment_status',
    header: 'Payment Status',
    cell: ({ row }) => {
      const { payment_display } = row.original;
      // No payment made yet
      if (!payment_display) {
        return (
          <Badge
            size="sm"
            variant="light"
            tt="none"
            fw={500}
            c="red.8"
            bg="red.1"
            data-testid="payment-not-paid"
          >
            Not Paid
          </Badge>
        );
      }

      return (
        <Stack gap={2}>
          <Badge variant="light" size="sm" tt="none" fw={500}>
            {payment_display.status}
          </Badge>
          <Text fz="xs" c="dimmed">
            {payment_display.method}
          </Text>
        </Stack>
      );
    },
  });

  const researchCategoryStudyTypeColumn = protocolColumnHelper.display({
    id: 'research_category_study_type',
    header: 'Category',
    cell: ({ row }) => {
      const {
        research_area,
        is_student_research,
        academic_degree,
        academic_degree_other,
      } = row.original;
      const researchAreaText = research_area?.join(', ');

      let studyTypeText = 'Non-student Research';
      if (is_student_research) {
        if (academic_degree === 'OTHER') {
          studyTypeText = academic_degree_other || 'Other';
        } else {
          studyTypeText = academic_degree || '-';
        }
      }

      return (
        <Stack gap={2}>
          <HoverText text={researchAreaText} maw={220} fw={500} c="gray.8" />
          <Text fz="xs" c="dimmed">
            {studyTypeText}
          </Text>
        </Stack>
      );
    },
  });

  // ─── Non-'all' tab columns ────────────────────────────────────────────

  const ircColumn = protocolColumnHelper.accessor('irc', {
    id: 'irc',
    header: 'IRC',
    cell: ({ row }) => (
      <Text fz="caption_l" maw={rem(230)} c="gray.8">
        {row.original?.irc ?? '-'}
      </Text>
    ),
  });

  const piSimpleColumn = protocolColumnHelper.accessor(
    'primary_investigators',
    {
      header: 'Principal investigator',
      cell: ({ row }) => (
        <PiCell investigators={row.original.primary_investigators} />
      ),
    },
  );

  const assignedToColumn = protocolColumnHelper.display({
    id: 'assigned_to',
    header: 'Assigned To',
    cell: ({ row }) => {
      const {
        has_assigned_secretary,
        has_assigned_ast_secretary,
        has_assigned_reviewer,
      } = row.original;
      const assignees = [
        {
          isAssigned: has_assigned_secretary,
          label: 'Secretary',
        },
        {
          isAssigned: has_assigned_ast_secretary,
          label: 'Ast. Secretary',
        },
        {
          isAssigned: has_assigned_reviewer,
          label: 'Reviewer',
        },
      ].filter(({ isAssigned }) => isAssigned);

      return assignees.length > 0 ? (
        <Stack gap={4} align="flex-start">
          {assignees.map(({ label }) => (
            <Badge key={label} variant="light" size="md" tt="none" fw={500}>
              {label}
            </Badge>
          ))}
        </Stack>
      ) : (
        <Text fz="caption_l" c="black">
          -
        </Text>
      );
    },
  });

  const approvalStageColumn = protocolColumnHelper.accessor('approval_stage', {
    header: 'Approval Stage',
    cell: ({ row }) => (
      <Text fz="caption_l" maw={rem(230)} c="black">
        {row.original?.approval_stage ?? '-'}
      </Text>
    ),
  });

  const approvedOnColumn = protocolColumnHelper.accessor('approved_on', {
    header: 'Approval Date',
    cell: ({ row }) => (
      <Text fz="caption_l" maw={rem(230)} c="black">
        {dayjs(row.original?.approved_date).isValid()
          ? dayjs(row.original?.approved_date).format(dateFormat)
          : '-'}
      </Text>
    ),
  });

  const inactiveDateColumn = protocolColumnHelper.accessor('inactive_date', {
    header: 'Inactive Date',
    cell: ({ row }) => (
      <Text fz="caption_l" maw={rem(230)} c="black">
        {dayjs(row.original?.inactive_date).isValid()
          ? dayjs(row.original?.inactive_date).format(dateFormat)
          : '-'}
      </Text>
    ),
  });

  const completedDateColumn = protocolColumnHelper.accessor(
    'study_completion_date',
    {
      header: 'Completed Date',
      cell: ({ row }) => (
        <Text fz="caption_l" maw={rem(230)} c="black">
          {dayjs(row.original?.study_completion_date).isValid()
            ? dayjs(row.original?.study_completion_date).format(dateFormat)
            : '-'}
        </Text>
      ),
    },
  );

  const stageColumn = protocolColumnHelper.accessor('stage', {
    header: 'Stage',
    cell: ({ row }) => {
      const { stage, status } = row.original;
      if (status === 'draft') return '-';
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

  // ─── Secretary view: next action and review progress ─────────────────

  const nextActionColumn = protocolColumnHelper.accessor('next_action', {
    id: 'next_action',
    header: 'Next Action',
    cell: ({ row }) => <NextActionCell nextAction={row.original.next_action} />,
  });

  const reviewProgressColumn = protocolColumnHelper.accessor(
    'review_progress',
    {
      id: 'review_progress',
      header: 'Reviews',
      cell: ({ row }) => (
        <ReviewProgressCell
          progress={row.original.review_progress}
          getReviewerHref={
            ircId
              ? (profileId) =>
                  createRoutePath(
                    { reviewerId: profileId },
                    AUTH_REVIEWER_DETAIL_ROUTE,
                    `irc=${ircId}`,
                  )
              : undefined
          }
        />
      ),
    },
  );

  // Nothing is pending on drafts or terminal tabs
  const withNextAction =
    showNextAction &&
    !['draft', 'approved', 'completed', 'inactive'].includes(status);

  // ─── Return columns based on tab ──────────────────────────────────────
  // Protocol, title, PI, research category, reviews / next action (secretary),
  // the tab's own columns, then status
  if (status === 'all') {
    return [
      serialNoColumn,
      protocolSummaryColumn,
      piEnhancedColumn,
      researchCategoryStudyTypeColumn,
      ...(spreadOnCondition(withNextAction, [
        reviewProgressColumn,
        nextActionColumn,
      ]) as []),
      paymentStatusColumn,
      statusBadgeColumn,
      actionsColumn,
    ];
  }

  const isDraft = status === 'draft';

  return [
    serialNoColumn,
    protocolSummaryColumn,

    ...(spreadOnCondition(
      status === 'pending_initial_screening' && individualProtocol,
      [ircColumn],
    ) as []),

    ...(spreadOnCondition(!isDraft, [
      piSimpleColumn,
      researchCategoryStudyTypeColumn,
    ]) as []),

    ...(withNextAction
      ? [reviewProgressColumn, nextActionColumn]
      : (spreadOnCondition(
          status === 'initial_screening' ||
            status === 'under_initial_screening' ||
            status === 'under_review' ||
            stage === 'pending_resubmission',
          [assignedToColumn],
        ) as [])),

    ...(spreadOnCondition(status === 'pending_approval', [
      reviewTypeColumn,
      approvalStageColumn,
    ]) as []),

    ...(spreadOnCondition(status === 'approved', [
      reviewTypeColumn,
      approvedOnColumn,
    ]) as []),

    ...(spreadOnCondition(!isDraft, [submissionDateColumn]) as []),

    ...(spreadOnCondition(status === 'inactive', [inactiveDateColumn]) as []),

    ...(spreadOnCondition(status === 'completed', [completedDateColumn]) as []),

    ...(spreadOnCondition(
      !withNextAction &&
        (status === 'in_progress' ||
          status === 'initial_screening' ||
          status === 'under_review' ||
          tab === 'shared'),
      [stageColumn],
    ) as []),

    // The tab already names the status
    ...(spreadOnCondition(!STATUS_NAMED_BY_TAB.includes(status), [
      statusBadgeColumn,
    ]) as []),

    actionsColumn,
  ];
}
