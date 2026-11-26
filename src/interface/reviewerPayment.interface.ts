export type TReviewerPayableStatus = 'pending' | 'paid';
export type TReviewerPayoutStatus = 'paid' | 'reverted';
/** Reviewer's confirmation that a payout arrived (asked for by the account team) */
export type TPayoutReceiptStatus =
  'requested' | 'confirmed' | 'disputed' | null;
export type TReviewCycleType =
  'initial' | 'amendment' | 'deviation' | 'sae' | 'progress' | 'final';

/** IRC admin setting: `irc/{id}/reviewer-payment-settings/` */
export interface IReviewerPaymentSettings {
  reviewer_payment_enabled: boolean;
  reviewer_payment_amount: string | number | null;
  /** The IRC's unpaid reviews (they stay payable if payment is turned off) */
  pending_payables_count?: number;
  pending_payables_amount?: string | number;
}

/** Totals returned with the monthly summary and `mine` lists */
export interface IReviewerPaymentStats {
  reviewers?: number;
  pending_count: number;
  pending_amount: string | number;
  paid_count: number;
  paid_amount: string | number;
}

/** One reviewer row of `protocols/reviewer-payments/monthly-summary/` */
export interface IReviewerPaymentSummary {
  reviewer_id: ID;
  name: string;
  email: string | null;
  pending_count: number;
  pending_amount: string | number;
  paid_count: number;
  paid_amount: string | number;
  has_bank_details: boolean;
}

/** What a reviewer is owed for one review cycle */
export interface IReviewerPayable {
  id: ID;
  irc: ID;
  irc_name: string;
  protocol: ID;
  protocol_num: string | null;
  scientific_title: string | null;
  protocol_type: string | null;
  submission_type: string | null;
  reviewer: ID;
  reviewer_name: string;
  cycle_type: TReviewCycleType;
  cycle_type_display: string;
  amount: string | number;
  submitted_date: string;
  period: string;
  status: TReviewerPayableStatus;
  payout: ID | null;
  paid_date: string | null;
  payment_reference: string | null;
  receipt_status?: TPayoutReceiptStatus;
}

/** A payment made to a reviewer for a month */
export interface IReviewerPayout {
  id: ID;
  irc: ID;
  irc_name: string;
  reviewer: ID;
  reviewer_name: string;
  period: string;
  total_amount: string | number;
  payable_count: number;
  paid_date: string;
  payment_reference: string | null;
  remarks: string | null;
  paid_by_name: string | null;
  status: TReviewerPayoutStatus;
  reverted_by_name: string | null;
  reverted_at: string | null;
  revert_reason: string | null;
  created_at: string;
  receipt_status?: TPayoutReceiptStatus;
  receipt_note?: string | null;
}
