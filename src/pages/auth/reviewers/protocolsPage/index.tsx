import {
  IIrcReviewerProtocol,
  IReviewerFilters,
} from '@/interface/reviewer.interface';
import { AUTH_REVIEWER_DETAIL_ROUTE } from '@/route-names';
import Table from '@components/Table';
import NoData from '@components/Table/NoData';
import useFilter from '@hooks/useFilter';
import {
  Badge,
  Box,
  Button,
  Center,
  Container,
  Group,
  Loader,
  Skeleton,
  Stack,
  Tabs,
  Text,
  Title,
} from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { PaginationState, Updater } from '@tanstack/react-table';
import { createRoutePath } from '@utils/route.utils';
import { RootState } from '@/redux/store';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import FormElements from '@components/Form/Elements';
import useReviewerPaymentScope from '@pages/auth/reviewerPayments/hooks/useReviewerPaymentScope';
import ClearFiltersButton from '../components/ClearFiltersButton';
import ExportExcelButton from '../components/ExportExcelButton';
import ReviewerFilters from '../components/reviewerFilters';
import { useReviewerProtocols } from '../hooks/useReviewerDetail';
import useReviewerScope from '../hooks/useReviewerScope';
import useReviewerTotals from '../hooks/useReviewerTotals';
import { REVIEW_BUCKETS, REVIEWER_PROTOCOLS_URL } from '../reviewers.constants';
import reviewerProtocolColumns from './reviewerProtocolColumns';

const ALL = 'all';

/**
 * All protocols assigned to a reviewer, by bucket (Assigned, Awaiting
 * Response, In Review, Completed, Declined). Opened from the reviewer page.
 */
export default function ReviewerProtocols() {
  const { reviewerId = '' } = useParams<{ reviewerId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  // Lead secretaries (IRC secretary / secretary admin) can open the protocols
  const myIrcs = useSelector((state: RootState) => state.irc.myIrcs);
  const {
    canView,
    isLoading: isScopeLoading,
    isReady,
    ircId,
    isSuperAdmin,
  } = useReviewerScope();
  const { filters, setFilters, pageIndex, pageSize } =
    useFilter<IReviewerFilters>();

  const isValidReviewer = /^\d+$/.test(reviewerId);
  const enabled = isReady && isValidReviewer;
  const reviewState = filters?.review_state || '';
  // Paid / unpaid: IRC account users and secretary / secretary admin
  const payments = useReviewerPaymentScope(false);
  const showPayment = payments.canView;

  const { summary, reviewer, totals } = useReviewerTotals(
    reviewerId,
    ircId,
    enabled,
  );
  const protocols = useReviewerProtocols(
    {
      reviewer: reviewerId,
      irc: ircId,
      from_month: filters?.from_month,
      to_month: filters?.to_month,
      review_state: reviewState || undefined,
      payment_status: showPayment ? filters?.payment_status : undefined,
      offset: pageIndex * pageSize,
      limit: pageSize,
    },
    enabled,
  );
  const secretaryIrcIds = new Set(
    myIrcs
      .filter(
        (irc) =>
          ['secretary', 'secretary_admin'].includes(irc.role) &&
          irc.status === 'active' &&
          irc.irc?.irc_status === 'active',
      )
      .map((irc) => String(irc.irc?.id)),
  );
  const columns = reviewerProtocolColumns(isSuperAdmin && !ircId, showPayment, {
    canOpen: (row) => secretaryIrcIds.has(String(row.irc_id)),
    from: location.pathname + location.search,
  });

  if (isScopeLoading) {
    return (
      <Center h={300}>
        <Loader />
      </Center>
    );
  }

  if (!canView || !isValidReviewer) {
    return (
      <Center h={300}>
        <NoData
          notFoundMessage={
            !canView
              ? 'You do not have access to the reviewer list.'
              : 'Reviewer not found.'
          }
        />
      </Center>
    );
  }

  const paginationState = { pageIndex, pageSize };
  const backToReviewer = () =>
    navigate(
      createRoutePath(
        { reviewerId },
        AUTH_REVIEWER_DETAIL_ROUTE,
        ircId ? `irc=${ircId}` : '',
      ),
    );

  return (
    <Container
      size="xxxl"
      p={{ base: 'sm', sm: 'md' }}
      bg="white"
      w="100%"
      style={{ borderRadius: 'var(--mantine-radius-md)' }}
      data-testid="reviewer-protocols-page"
    >
      <Stack gap="md">
        <Group justify="space-between" align="flex-start">
          <Box>
            {summary.isLoading ? (
              <Skeleton h={22} w={260} />
            ) : (
              <>
                <Title order={5} c="black">
                  Assigned Protocols – {reviewer?.name || 'Reviewer'}
                </Title>
                <Text fz="caption_l" c="dimmed">
                  {reviewer?.email || '-'}
                </Text>
              </>
            )}
          </Box>
          <Group gap="xs">
            <ExportExcelButton
              options={[
                {
                  label: 'Export',
                  url: `/${REVIEWER_PROTOCOLS_URL}/excel/`,
                  params: {
                    reviewer: reviewerId,
                    irc: ircId,
                    review_state: reviewState,
                    from_month: filters?.from_month,
                    to_month: filters?.to_month,
                    payment_status: showPayment
                      ? filters?.payment_status
                      : undefined,
                  },
                  fileName: `assigned-protocols-${reviewerId}`,
                },
              ]}
            />
            <Button
              leftSection={<IconArrowLeft size={18} />}
              variant="outline"
              size="xs"
              radius="md"
              onClick={backToReviewer}
            >
              Back to reviewer
            </Button>
          </Group>
        </Group>

        {/* Switching bucket starts again from the first page, other filters cleared */}
        <Tabs
          value={reviewState || ALL}
          onChange={(value) =>
            setFilters({
              review_state: value === ALL ? '' : (value ?? ''),
              payment_status: '',
            } as Partial<IReviewerFilters>)
          }
        >
          <Tabs.List>
            {REVIEW_BUCKETS.map((bucket) => (
              <Tabs.Tab
                key={bucket.label}
                value={bucket.value || ALL}
                rightSection={
                  <Badge size="xs" variant="light" color="gray" circle>
                    {summary.isLoading ? '-' : totals[bucket.countKey]}
                  </Badge>
                }
              >
                {bucket.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs>

        <Group gap="xs" align="flex-start">
          <ReviewerFilters showSearch={false} showReviewState={false} />
          {showPayment && (
            <FormElements
              type="select"
              value={filters?.payment_status}
              placeholder="Payment"
              aria-label="Payment"
              data={[
                { value: 'pending', label: 'Unpaid' },
                { value: 'paid', label: 'Paid' },
              ]}
              size="xs"
              clearable
              onChange={(value: string) =>
                setFilters({
                  payment_status: value,
                } as Partial<IReviewerFilters>)
              }
            />
          )}
          <ClearFiltersButton keep={['irc', 'review_state']} />
        </Group>
        <Table<IIrcReviewerProtocol>
          data={protocols.data?.data?.results ?? []}
          columns={columns}
          loading={protocols.isLoading || protocols.isFetching}
          noData={<NoData notFoundMessage="No protocols found." />}
          pagination={{
            state: paginationState,
            rowCount: protocols.data?.data?.count ?? 0,
            onPaginationChange: (
              pagination: PaginationState | Updater<PaginationState>,
            ) => {
              const next =
                typeof pagination === 'function'
                  ? pagination(paginationState)
                  : pagination;
              setFilters(next as Partial<IReviewerFilters>);
            },
          }}
        />
      </Stack>
    </Container>
  );
}
