/**
 * Reviewer of an IRC with the counts of protocols assigned to them.
 * Response item of `reports/irc-reviewers/`.
 */
export interface IIrcReviewer {
  /** Null in the all-IRCs list (one row per reviewer across IRCs) */
  irc_id: ID | null;
  irc_name: string | null;
  profile_id: ID;
  name: string | null;
  email: string | null;
  is_irc_member: boolean | null;
  /** Every assignment (incl. declined and removed) */
  total_protocols: number;
  /** Invited, not yet accepted or declined */
  awaiting_count: number;
  /** Accepted, review not submitted yet */
  in_progress_count: number;
  completed_count: number;
  declined_count: number;
  last_assigned_date: string | null;
  /** Payment columns, only for the IRC's account users / secretaries */
  pending_count?: number;
  pending_amount?: string | number;
  paid_count?: number;
  paid_amount?: string | number;
  has_bank_details?: boolean;
}

/**
 * Protocol assigned to a reviewer with the protocol and review status.
 * Response item of `reports/irc-reviewer-protocols/`.
 */
export interface IIrcReviewerProtocol {
  id: ID;
  irc_id: ID;
  irc_name: string;
  profile_id: ID;
  reviewer_name: string | null;
  reviewer_email: string | null;
  protocol_id: ID;
  protocol_num: string | null;
  scientific_title: string | null;
  protocol_type: string | null;
  submission_type: string | null;
  protocol_status: string;
  protocol_stage: string | null;
  assigned_date: string | null;
  deadline: string | null;
  review_status: string;
  reviewer_status: string;
  reviewer_decision: string | null;
  review_submitted_date: string | null;
  /** Payment of this review (IRC account users / secretaries only): pending = unpaid */
  payment_state?: 'pending' | 'paid' | null;
  payment_amount?: string | number | null;
  payment_paid_date?: string | null;
}

export interface IReviewerFilters {
  irc?: string;
  search?: string;
  protocol_status?: string;
  reviewer_status?: string;
  year?: string;
  /** Period (YYYY-MM months): assignments by assigned date, payments by submitted date */
  from_month?: string;
  to_month?: string;
  /** paid | pending (unpaid), for users who can view payments */
  payment_status?: string;
  /** Assigned protocols page bucket: awaiting | in_review | completed | declined (none = all) */
  review_state?: string;
}
