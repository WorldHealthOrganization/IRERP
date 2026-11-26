import { IResponse } from '@/interface/api.interface';
import { IIrcReviewer } from '@/interface/reviewer.interface';
import { IReviewerPaymentStats } from '@/interface/reviewerPayment.interface';
import List from '@components/List';
import NoData from '@components/Table/NoData';
import useFetch from '@hooks/useFetch';
import {
  Alert,
  Badge,
  Button,
  Card,
  Center,
  Container,
  Group,
  Loader,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import PaymentFilters from '@pages/auth/reviewerPayments/components/paymentFilters';
import PayoutHistoryDrawer from '@pages/auth/reviewerPayments/components/PayoutHistoryDrawer';
import { openPayReviewersModal } from '@pages/auth/reviewerPayments/components/PayReviewersModal';
import useReviewerPaymentScope from '@pages/auth/reviewerPayments/hooks/useReviewerPaymentScope';
import {
  formatNpr,
  formatPeriod,
} from '@pages/auth/reviewerPayments/reviewerPayments.constants';
import { IconCash, IconHistory, IconInfoCircle } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ClearFiltersButton from './components/ClearFiltersButton';
import ExportExcelButton from './components/ExportExcelButton';
import useReviewerColumns from './components/reviewerColumns';
import ReviewerFilters from './components/reviewerFilters';
import useReviewerScope from './hooks/useReviewerScope';
import {
  COMPLETED_REVIEWS_EXCEL_URL,
  REVIEWERS_URL,
} from './reviewers.constants';
import {
  MONTHLY_SUMMARY_EXCEL_URL,
  PAID_SUMMARY_EXCEL_URL,
} from '@pages/auth/reviewerPayments/reviewerPayments.constants';

type TReviewerListResponse = IResponse<{
  payment_stats?: IReviewerPaymentStats;
  can_pay?: boolean;
  /** The IRC's current reviewer payment setting */
  reviewer_payment_enabled?: boolean;
  reviewer_payment_amount?: string | number | null;
}>;

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card withBorder radius="md" p="sm">
      <Text fz="caption_m" c="dimmed" tt="uppercase" fw={500}>
        {label}
      </Text>
      <Text fz="body_m" fw={600} c="gray.12">
        {value}
      </Text>
    </Card>
  );
}

/**
 * The IRC's reviewers. One period filter (from_month / to_month) drives the
 * whole page: review counts by assigned date and, for the IRC's account users
 * and secretary / secretary admin, payments by review-submitted date (the
 * payment columns and cards). Account users can pay reviewers in bulk here.
 */
export default function Reviewers() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { canView, isLoading, isReady, isSuperAdmin } = useReviewerScope();
  const payments = useReviewerPaymentScope();
  const showPayments = payments.canView;
  const includeEarlier = searchParams.get('include_earlier') === 'true';
  const [selected, setSelected] = useState<Record<string, IIrcReviewer>>({});
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(
    () => setSelected({}),
    [payments.ircId, payments.fromMonth, payments.toMonth, includeEarlier],
  );

  // Same query key as the List below, so this reads the cached response
  const list = useFetch<'get', TReviewerListResponse>(
    REVIEWERS_URL,
    'get',
    { enabled: isReady && showPayments },
    searchParams.toString(),
  );
  const stats = list.data?.data?.payment_stats;
  // The backend decides too; hide pay actions if it says no
  const canPay = payments.canPay && list.data?.data?.can_pay !== false;
  const paymentEnabled = list.data?.data?.reviewer_payment_enabled;

  // Before the early returns: a hook must run on every render
  const columns = useReviewerColumns(
    showPayments
      ? {
          canPay,
          selected,
          onToggle: (row) =>
            setSelected((prev) => {
              const next = { ...prev };
              const key = String(row.profile_id);
              if (next[key]) delete next[key];
              else next[key] = row;
              return next;
            }),
          onToggleAll: (rows, checked) =>
            setSelected((prev) => {
              const next = { ...prev };
              rows.forEach((row) => {
                if (checked) next[String(row.profile_id)] = row;
                else delete next[String(row.profile_id)];
              });
              return next;
            }),
        }
      : undefined,
    isSuperAdmin,
    navigate,
  );

  if (isLoading || payments.isLoading) {
    return (
      <Center h={300}>
        <Loader />
      </Center>
    );
  }

  if (!canView) {
    return (
      <Center h={300}>
        <NoData notFoundMessage="You do not have access to the reviewer list." />
      </Center>
    );
  }

  const selectedRows = Object.values(selected);

  const paymentButtons = showPayments
    ? [
        <Button
          key="history"
          size="xs"
          radius="md"
          variant="default"
          leftSection={<IconHistory size={16} />}
          onClick={() => setHistoryOpen(true)}
        >
          Payout history
        </Button>,
        ...(canPay
          ? [
              <Button
                key="pay"
                size="xs"
                radius="md"
                leftSection={<IconCash size={16} />}
                disabled={!selectedRows.length}
                data-testid="pay-selected"
                onClick={() =>
                  openPayReviewersModal({
                    ircId: payments.ircId as string,
                    fromMonth: payments.fromMonth,
                    toMonth: payments.toMonth,
                    includeEarlier,
                    reviewers: selectedRows.map((row) => ({
                      reviewer_id: row.profile_id,
                      name: row.name,
                      pending_count: row.pending_count ?? 0,
                      pending_amount: row.pending_amount ?? 0,
                    })),
                    onPaid: () => setSelected({}),
                  })
                }
              >
                Pay selected
                {selectedRows.length ? (
                  <Badge ml={6} size="xs" variant="white">
                    {selectedRows.length}
                  </Badge>
                ) : null}
              </Button>,
            ]
          : []),
      ]
    : [];

  return (
    <Container
      size="xxxl"
      p={{ base: 'sm', sm: 'md' }}
      bg="white"
      c="dimmed"
      w="100%"
      style={{
        borderRadius: 'var(--mantine-radius-md)',
      }}
      data-testid="reviewers-page"
    >
      <List<IIrcReviewer>
        url={REVIEWERS_URL}
        columns={columns}
        hideSorting
        queryOptions={{
          enabled: isReady,
        }}
        title={
          <Stack gap={2}>
            <Title order={6} c="black">
              Reviewers
            </Title>
            <Text fz="caption_m" c="dimmed">
              Reviewers assigned to protocols during the review phase
              {showPayments &&
                '. Reviews are payable once per review cycle after submission.'}
              {showPayments && !canPay && ' You can view payments only.'}
            </Text>
          </Stack>
        }
        headerBtns={[
          <ExportExcelButton
            key="export"
            options={[
              {
                // One row per reviewer per review cycle, with the submission type
                label: 'Completed reviews',
                url: `/${COMPLETED_REVIEWS_EXCEL_URL}`,
                params: {
                  irc: searchParams.get('irc'),
                  from_month: searchParams.get('from_month'),
                  to_month: searchParams.get('to_month'),
                },
                fileName: 'completed-reviews',
              },
              ...(showPayments
                ? [
                    {
                      // Amount due per reviewer with bank details (all time by default)
                      label: 'Unpaid reviewers',
                      url: `/${MONTHLY_SUMMARY_EXCEL_URL}`,
                      params: {
                        irc: payments.ircId,
                        from_month: payments.fromMonth,
                        to_month: payments.toMonth,
                        include_earlier: includeEarlier || undefined,
                      },
                      fileName: 'unpaid-reviewers',
                    },
                    {
                      label: 'Paid reviewers',
                      url: `/${PAID_SUMMARY_EXCEL_URL}`,
                      params: {
                        irc: payments.ircId,
                        from_month: payments.fromMonth,
                        to_month: payments.toMonth,
                      },
                      fileName: 'paid-reviewers',
                    },
                  ]
                : []),
            ]}
          />,
          ...paymentButtons,
        ]}
        listHeader={
          <Stack gap="xs">
            <ReviewerFilters showIrcFilter={isSuperAdmin} />
            <Group gap="sm" justify="space-between">
              <Group gap="sm">
                {showPayments && <PaymentFilters />}
                <Text fz="caption_m" c="dimmed" data-testid="period-hint">
                  Period ({formatPeriod(payments.fromMonth, payments.toMonth)}
                  ): review counts by assigned date
                  {showPayments && ', payments by review-submitted date'}.
                </Text>
              </Group>
              {/* Keeps the IRC for IRC users (the super admin's IRC is a filter) */}
              <ClearFiltersButton keep={isSuperAdmin ? [] : ['irc']} />
            </Group>
            {/* The IRC admin's setting: when off, new reviews are not payable */}
            {showPayments && paymentEnabled === false && (
              <Alert
                color="orange"
                icon={<IconInfoCircle size={18} />}
                data-testid="payment-setting-off"
              >
                <Text fz="caption_l">
                  Reviewer payment is turned off for this IRC. New reviews are
                  not payable. Reviews submitted while it was on remain payable.
                </Text>
              </Alert>
            )}
            {showPayments && paymentEnabled && (
              <Text fz="caption_m" c="dimmed" data-testid="payment-setting-on">
                Reviewer payment: on,{' '}
                {formatNpr(list.data?.data?.reviewer_payment_amount ?? 0)} per
                review.
              </Text>
            )}
            {showPayments && (
              <SimpleGrid cols={{ base: 2, md: 4 }} data-testid="payment-stats">
                <StatCard
                  label="Reviewers with payments"
                  value={stats?.reviewers ?? 0}
                />
                <StatCard
                  label="Unpaid reviews"
                  value={stats?.pending_count ?? 0}
                />
                <StatCard
                  label="Amount due"
                  value={formatNpr(stats?.pending_amount)}
                />
                <StatCard label="Paid" value={formatNpr(stats?.paid_amount)} />
              </SimpleGrid>
            )}
          </Stack>
        }
        noData={<NoData notFoundMessage="No reviewers found." />}
      />
      {showPayments && (
        <PayoutHistoryDrawer
          opened={historyOpen}
          onClose={() => setHistoryOpen(false)}
          ircId={payments.ircId}
          fromMonth={payments.fromMonth}
          toMonth={payments.toMonth}
          canPay={canPay}
        />
      )}
    </Container>
  );
}
