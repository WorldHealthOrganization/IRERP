import queryClient from '@libs/queryClient';
import dayjs from 'dayjs';

export const REVIEWER_PAYMENTS_BASE_URL = 'protocols/reviewer-payments';
export const MONTHLY_SUMMARY_URL = `${REVIEWER_PAYMENTS_BASE_URL}/monthly-summary`;
export const MONTHLY_SUMMARY_EXCEL_URL = `${REVIEWER_PAYMENTS_BASE_URL}/monthly-summary/excel/`;
export const PAYABLES_URL = `${REVIEWER_PAYMENTS_BASE_URL}/payables`;
export const PAID_SUMMARY_EXCEL_URL = `${REVIEWER_PAYMENTS_BASE_URL}/paid-summary/excel/`;
export const REVIEWER_STATEMENT_EXCEL_URL = `${REVIEWER_PAYMENTS_BASE_URL}/reviewer-statement/excel/`;
export const PAY_URL = `${REVIEWER_PAYMENTS_BASE_URL}/pay/`;
export const PAYOUTS_URL = `${REVIEWER_PAYMENTS_BASE_URL}/payouts`;
export const MY_PAYMENTS_URL = `${REVIEWER_PAYMENTS_BASE_URL}/mine`;
export const revertPayoutUrl = (payoutId: ID) =>
  `${REVIEWER_PAYMENTS_BASE_URL}/payouts/${payoutId}/revert/`;

export const PAY_REVIEWERS_MODAL_ID = 'payReviewersModal';
export const REVERT_PAYOUT_MODAL_ID = 'revertPayoutModal';

/** NPR 1,500 */
export const formatNpr = (value?: string | number | null) =>
  `NPR ${Number(value || 0).toLocaleString()}`;

export const PAYMENT_STATUS_COLORS: Record<string, { c: string; bg: string }> =
  {
    pending: { c: 'blue.9', bg: 'blue.1' },
    paid: { c: 'green.9', bg: 'green.1' },
    reverted: { c: 'red.9', bg: 'red.1' },
  };

export const getPaymentStatusColors = (status?: string | null) =>
  PAYMENT_STATUS_COLORS[status ?? ''] ?? { c: 'gray.9', bg: 'gray.1' };

/** Reviewer's confirmation that a payout arrived */
export const RECEIPT_STATUS: Record<
  string,
  { label: string; c: string; bg: string }
> = {
  requested: { label: 'Awaiting confirmation', c: 'orange.9', bg: 'orange.1' },
  confirmed: { label: 'Received', c: 'green.9', bg: 'green.1' },
  disputed: { label: 'Problem reported', c: 'red.9', bg: 'red.1' },
};

/**
 * Refetch every reviewer-payments query (payables, payouts, mine) and the
 * reviewer list / summary, which show the unpaid amounts.
 */
export const refetchReviewerPayments = () =>
  queryClient.refetchQueries({
    predicate: (query) => {
      const key = String(query.queryKey?.[0] ?? '');
      return (
        key.includes(REVIEWER_PAYMENTS_BASE_URL) ||
        key.includes('reports/irc-reviewers')
      );
    },
  });

/** "Sep 2026", "Jan 2026 – Sep 2026" or "All time" for a from_month / to_month period */
export const formatPeriod = (fromMonth?: string, toMonth?: string) => {
  const label = (month?: string) =>
    month ? dayjs(`${month}-01`).format('MMM YYYY') : '…';
  if (!fromMonth && !toMonth) return 'All time';
  if (fromMonth === toMonth) return label(fromMonth);
  return `${label(fromMonth)} – ${label(toMonth)}`;
};
