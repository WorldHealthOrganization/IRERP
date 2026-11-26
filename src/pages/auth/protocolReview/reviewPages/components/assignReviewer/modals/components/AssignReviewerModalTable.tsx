import { formatInstitutionName } from '@utils/irc.utils';
import {
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { IListReponse, IResponse } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { TReviewer } from '@/validations/protocol/reviewAndRenewal.validation';
import ProfileAvatar from '@components/profile/viewProfile';
import COITag from '@pages/auth/protocolReview/components/conflictOfInterest/COITag';
import Table from '@components/Table';
import useFetch from '@hooks/useFetch';
import {
  Badge,
  Button,
  em,
  Group,
  rem,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { usePostApprovalReviewers } from '@pages/auth/protocolReview/reviewPages/postApproval/hooks/usePostApprovalReviewers';
import { IconArrowRight, IconCircleCheck } from '@tabler/icons-react';
import { createColumnHelper } from '@tanstack/react-table';
import queryGenerator from '@utils/queryGenerator';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { AssignReviewerFilter } from '../../assignReviewer.interface';
import { handleReviewerFormModal } from '../ReviewerFormModal';
import styles from './AssignReviewerModalTable.module.css';
import ReviewerNotFound from './ReviewerNotFound';

// Shared empty array: keeps `postApprovalReviewers` referentially stable while
// loading, so the memo built on it is not recomputed on every render.
const NO_REVIEWERS: never[] = [];

interface AssignReviewerModalTableProps {
  reportId?: ID;
  filters: AssignReviewerFilter;
  selectedType: 'irc' | 'external';
}
const colHelper = createColumnHelper<TReviewer>();

export default function AssignReviewerModalTable({
  filters,
  selectedType,
  reportId,
}: AssignReviewerModalTableProps) {
  const { id } = useParams<ProtocolReviewParams>();
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const [debouncedFilters] = useDebouncedValue(filters, 500);

  const hasSearchFilters = !!(
    debouncedFilters.search || debouncedFilters.technical_expertise
  );
  const isRecommendedMode = selectedType === 'external' && !hasSearchFilters;

  const filterQuery = useMemo(() => {
    if (isRecommendedMode) {
      return id ? queryGenerator({ protocol_id: id }).slice(1) : '';
    }
    if (selectedType === 'external') {
      const baseQuery = queryGenerator({
        search: debouncedFilters.search,
        technical_expertise: debouncedFilters.technical_expertise,
        ...(id ? { protocol_id: id } : {}),
      }).slice(1);
      return baseQuery ? `${baseQuery}&external=true` : 'external=true';
    }
    return queryGenerator({
      search: debouncedFilters.search,
      technical_expertise: debouncedFilters.technical_expertise,
      ...(id ? { protocol_id: id } : {}),
    }).slice(1);
  }, [
    debouncedFilters.search,
    debouncedFilters.technical_expertise,
    id,
    selectedType,
    isRecommendedMode,
  ]);

  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  // A report id means a post-approval report is being reviewed. Do not use
  // the protocol status: an amendment under review moves it out of approved,
  // which sent report reviewers to the amendment submission.
  const isReportReview = !!reportId;

  const recommendedReviewersQuery = useFetch<'get', IListReponse<TReviewer>>(
    '/protocols/reviewers/recommended-external-reviewers/',
    'get',
    { enabled: isRecommendedMode },
    filterQuery,
  );

  const searchReviewersQuery = useFetch<'get', IListReponse<TReviewer>>(
    'profiles/search-for-reviewer',
    'get',
    { enabled: !isRecommendedMode },
    filterQuery,
  );

  const reviewers = useMemo(
    () =>
      isRecommendedMode
        ? (recommendedReviewersQuery.data?.data?.results ?? [])
        : (searchReviewersQuery.data?.data?.results ?? []),
    [
      isRecommendedMode,
      recommendedReviewersQuery.data?.data?.results,
      searchReviewersQuery.data?.data?.results,
    ],
  );

  const isTableLoading = isRecommendedMode
    ? recommendedReviewersQuery.isLoading ||
      recommendedReviewersQuery.isFetching ||
      recommendedReviewersQuery.isRefetching
    : searchReviewersQuery.isLoading ||
      searchReviewersQuery.isFetching ||
      searchReviewersQuery.isRefetching;

  const reviewerValidationMutation = useFetch<'post', IResponse<unknown>>(
    `/protocols/reviewers/validate-coi-for-reviewer/`,
    'post',
  );

  const [protocolReviewers] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.REVIEWER}`,
    queryOptions: {
      enabled: !!protocolData && !isReportReview,
    },
  });

  const postApprovalReviewerQuery = usePostApprovalReviewers(reportId as ID, {
    enabled: isReportReview,
  });

  const postApprovalReviewers =
    postApprovalReviewerQuery.data?.data.results ?? NO_REVIEWERS;

  const assignedReviewers = useMemo(
    () =>
      isReportReview
        ? postApprovalReviewers?.map((r) => ({
            id: r?.reviewer?.id,
            reviewer_status: r?.status,
          }))
        : protocolReviewers?.map((r) => ({
            id: r.reviewer,
            reviewer_status: r.reviewer_status,
          })),
    [protocolReviewers, postApprovalReviewers, isReportReview],
  );

  // Check conflict of interest, then open the assign form for the reviewer.
  const openAssignForm = (reviewer: TReviewer) => {
    reviewerValidationMutation.mutate(
      {
        reviewer: reviewer.id,
        protocol: id,
      },
      {
        onSuccess: () => {
          handleReviewerFormModal(reviewer, reportId);
        },
        onError: (error) => {
          notifications.show({
            color: 'red',
            title: 'Error',
            message: error?.error?.detail || '',
          });
        },
      },
    );
  };

  const conflictedIds = new Set(
    (protocolData?.coi?.conflicted_profile_ids ?? []).map(String),
  );

  const columns = [
    colHelper.accessor('fullname', {
      header: 'Full Name',
      id: 'profile',
      cell: ({ row }) => {
        const isAssigned = !!assignedReviewers?.find(
          (r) => Number(r.id) === Number(row.original.id),
        );
        return (
          <ProfileAvatar
            // Not yet assigned: the name opens the same assign form as "Assign".
            {...(!isAssigned && {
              mode: 'modal' as const,
              onOpenModal: () => openAssignForm(row.original),
            })}
            src={row.original.image}
            alt={row.original.fullname}
            radius="full"
            userId={row.original.id as ID}
            size={em(40)}
            textProps={{
              size: 'caption_l',
              fw: 500,
            }}
            additionalNameElement={
              <Group gap="xs">
                {isRecommendedMode && row.original.is_recommended && (
                  <Badge size="sm" tt="none" variant="light" color="green">
                    Recommended
                  </Badge>
                )}
                {conflictedIds.has(String(row.original.id)) && <COITag />}
              </Group>
            }
            name={row.original.fullname}
            detailsSlot={
              <Text c="dimmed" fz="caption_m" fw={400}>
                {row.original.email}
              </Text>
            }
          />
        );
      },
    }),
    colHelper.accessor('technical_expertise', {
      id: 'technical_expertise',
      header: 'Technical Expertise',
      cell: ({ row }) => {
        if (!row.original?.technical_expertise) return;

        const maxVisibleCertificates = 2;

        if (
          !Array.isArray(row.original.technical_expertise) ||
          row.original.technical_expertise.length === 0
        ) {
          return <Text>-</Text>;
        }

        const visibleCertificates = row.original.technical_expertise.slice(
          0,
          maxVisibleCertificates,
        );
        const hiddenCertificatesCount =
          row.original.technical_expertise.length - maxVisibleCertificates;
        const allExpertise = row.original.technical_expertise;

        return (
          <Tooltip label={allExpertise.join(', ')} multiline>
            <Group gap={rem(4)} preventGrowOverflow={false} w={rem(200)}>
              {visibleCertificates.map((expertise, index) => (
                <Badge
                  variant="transparent"
                  bg="gray.1"
                  key={index}
                  fw={400}
                  style={(theme) => ({
                    fontSize: theme.fontSizes.caption_m,
                    textTransform: 'none',
                  })}
                >
                  {expertise}
                </Badge>
              ))}
              {hiddenCertificatesCount > 0 && (
                <Badge
                  variant="transparent"
                  bg="gray.1"
                  fw={400}
                  style={(theme) => ({
                    fontSize: theme.fontSizes.caption_m,
                    textTransform: 'none',
                  })}
                >
                  +{hiddenCertificatesCount} more
                </Badge>
              )}
            </Group>
          </Tooltip>
        );
      },
    }),

    colHelper.accessor('institutions', {
      id: 'institutions',
      header: 'Institute Affiliation',
      cell: ({ row }) => {
        const institutions = row.original.institutions ?? [];
        if (institutions.length === 0) return <Text>-</Text>;

        const maxVisibleInstitutions = 2;
        const visibleInstitutions = institutions.slice(
          0,
          maxVisibleInstitutions,
        );
        const hiddenInstitutionsCount =
          institutions.length - maxVisibleInstitutions;
        const allInstitutionNames = institutions.map((institution) =>
          formatInstitutionName(
            institution.institution_name,
            institution.district,
          ),
        );

        return (
          <Tooltip
            label={allInstitutionNames.join('; ')}
            multiline
            disabled={institutions.length <= maxVisibleInstitutions}
          >
            <Stack gap={2} w={rem(200)}>
              {visibleInstitutions.map((institution, index) => (
                <Text
                  key={institution.institution_id ?? index}
                  fz="caption_m"
                  fw={400}
                  title={allInstitutionNames[index]}
                  truncate
                >
                  {allInstitutionNames[index]}
                </Text>
              ))}
              {hiddenInstitutionsCount > 0 && (
                <Text fz="caption_m" c="dimmed">
                  +{hiddenInstitutionsCount} more
                </Text>
              )}
            </Stack>
          </Tooltip>
        );
      },
    }),

    colHelper.display({
      id: 'reviews',
      header: 'Pending / Completed',
      cell: ({ row }) => {
        return (
          <Stack gap={2}>
            <Text c="dimmed" fz="caption_m">
              Pending: {row.original.pending_reviews ?? '-'}
            </Text>
            <Text c="dimmed" fz="caption_m">
              Completed: {row.original.completed_reviews ?? '-'}
            </Text>
          </Stack>
        );
      },
    }),
    colHelper.display({
      id: 'assignment_stats',
      header: 'Last Assigned / Avg. Time',
      cell: ({ row }) => {
        return (
          <Stack gap={2}>
            <Text c="dimmed" fz="caption_m">
              Last Assigned:{' '}
              {row.original.last_assigned_date
                ? dayjs(row.original.last_assigned_date).format(dateFormat)
                : '-'}
            </Text>
            <Text c="dimmed" fz="caption_m">
              Avg. Review Time: {row.original.average_review_time ?? '-'}
            </Text>
          </Stack>
        );
      },
    }),
    colHelper.display({
      id: 'actions',
      cell: ({ row }) => {
        const reviewerId = row.original.id;
        const reviewerAssignment = assignedReviewers?.find(
          (r) => Number(r.id) === Number(reviewerId),
        );
        const isAssigned = !!reviewerAssignment;
        return !isAssigned ? (
          <Button
            variant="transparent"
            c="gray"
            fz="caption_l"
            fw={500}
            className="bg-transparent"
            rightSection={<IconArrowRight size={16} stroke={2} />}
            onClick={() => openAssignForm(row.original)}
          >
            Assign
          </Button>
        ) : (
          <Text
            className="inline-flex items-center gap-1"
            fw={500}
            fz="caption_l"
            tt="capitalize"
          >
            <IconCircleCheck size={16} color="black" stroke={2} />
            {reviewerAssignment?.reviewer_status}
          </Text>
        );
      },
    }),
  ];

  return (
    <Table
      noData={<ReviewerNotFound />}
      columns={columns}
      data={reviewers}
      loading={isTableLoading}
      className={styles.assignReviewerTable}
      rowProps={(row) => {
        const reviewerAssignment = assignedReviewers?.find(
          (r) => Number(r.id) === Number(row.original.id),
        );
        return {
          bg: reviewerAssignment
            ? [
                PROTOCOL_REVIEWER_STATUS.UNASSIGNED,
                PROTOCOL_REVIEWER_STATUS.DECLINED,
                PROTOCOL_REVIEWER_STATUS.INACTIVE,
              ].includes(
                reviewerAssignment.reviewer_status as PROTOCOL_REVIEWER_STATUS,
              )
              ? 'red.1'
              : [
                    PROTOCOL_REVIEWER_STATUS.INVITED,
                    PROTOCOL_REVIEWER_STATUS.ACCEPTED,
                    PROTOCOL_REVIEWER_STATUS.ASSIGNED,
                  ].includes(
                    reviewerAssignment.reviewer_status as PROTOCOL_REVIEWER_STATUS,
                  )
                ? 'blue.1'
                : undefined
            : undefined,
        };
      }}
    />
  );
}
