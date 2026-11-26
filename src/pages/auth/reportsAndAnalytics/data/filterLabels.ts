import {
  PAYMENT_STATUS_OPTIONS,
  PROTOCOL_REVIEW_TYPES,
  PROTOCOL_STATUS,
  STUDY_DESIGN_TYPES,
  SUBMISSION_TYPE_OPTIONS,
} from '@/constants/protocols';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';

export const FILTER_LABELS: Record<string, string> = {
  status: 'Status',
  study_type: 'Study Type',
  assigned_irc: 'Assigned IRC',
  site_ircs: 'Site IRC',
  irc_name: 'IRC Name',
  research_domain: 'Research Domain',
  research_area: 'Research Area',
  review_type: 'Review Type',
  request_type: 'Request Type',
  sponsors: 'Sponsor',
  payment_status: 'Payment Status',
  year: 'Year',
  date_type: 'Date Type',
  from_date: 'From Date',
  to_date: 'To Date',
};

const STATUS_VALUE_LABELS: Record<string, string> = {
  [PROTOCOL_STATUS.UNDER_REVIEW]: 'Under Review',
  [PROTOCOL_STATUS.APPROVED]: 'Approved',
  [PROTOCOL_STATUS.COMPLETED]: 'Completed',
  [PROTOCOL_STATUS.REJECTED]: 'Rejected',
  [PROTOCOL_STATUS.WITHDRAWN]: 'Withdrawn',
  [PROTOCOL_STATUS.SUSPENDED]: 'Suspended',
  [PROTOCOL_STATUS.TERMINATED]: 'Terminated',
  [PROTOCOL_STATUS.INITIAL_SCREENING]: 'Under Initial Screening',
  [PROTOCOL_STATUS.RESUBMISSION_REQUESTED]: 'Resubmission Requested',
  [PROTOCOL_STATUS.IN_PROGRESS]: 'In Progress',
  [PROTOCOL_STATUS.SHARED]: 'Shared',
  [PROTOCOL_STATUS.REVIEW_COMPLETED]: 'Review Completed',
};

const STUDY_TYPE_VALUE_LABELS: Record<string, string> = {
  [STUDY_DESIGN_TYPES.INTERVENTIONAL]: 'Interventional',
  [STUDY_DESIGN_TYPES.OBSERVATIONAL]: 'Observational',
};

const REVIEW_TYPE_VALUE_LABELS: Record<string, string> = {
  [PROTOCOL_REVIEW_TYPES.EXEMPT_FROM_REVIEW]: 'Exempt From Review',
  [PROTOCOL_REVIEW_TYPES.EXPEDITED_REVIEW]: 'Expedited Review',
  [PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW]: 'Full Board Review',
};

const REQUEST_TYPE_VALUE_LABELS: Record<string, string> =
  SUBMISSION_TYPE_OPTIONS.reduce(
    (acc, opt) => ({ ...acc, [opt.value]: opt.label }),
    {} as Record<string, string>,
  );

const PAYMENT_STATUS_VALUE_LABELS: Record<string, string> =
  PAYMENT_STATUS_OPTIONS.reduce(
    (acc, opt) => ({ ...acc, [opt.value]: opt.label }),
    {} as Record<string, string>,
  );

const DATE_TYPE_VALUE_LABELS: Record<string, string> = {
  submission_date: 'Submission Date',
  approval_date: 'Approval Date',
  rejected_date: 'Rejected Date',
  withdrawn_date: 'Withdrawn Date',
  completed_date: 'Completed Date',
};

const VALUE_LABEL_MAP: Record<string, Record<string, string>> = {
  status: STATUS_VALUE_LABELS,
  study_type: STUDY_TYPE_VALUE_LABELS,
  review_type: REVIEW_TYPE_VALUE_LABELS,
  request_type: REQUEST_TYPE_VALUE_LABELS,
  payment_status: PAYMENT_STATUS_VALUE_LABELS,
  date_type: DATE_TYPE_VALUE_LABELS,
};

const UTILITY_KEYS = ['offset', 'limit', 'query', 'sort_by', 'order', 'irc'];

function resolveDisplayValue(key: string, value: string): string {
  if (key === 'from_date' || key === 'to_date') {
    const formatted = dayjs(value).format('MMM D, YYYY');
    return formatted === 'Invalid Date' ? value : formatted;
  }

  const valueLabels = VALUE_LABEL_MAP[key];
  if (valueLabels?.[value]) {
    return valueLabels[value];
  }

  return normalizeSnakeCase(value);
}

export interface ActiveFilter {
  key: string;
  label: string;
  displayValue: string;
}

export function getActiveFilters(
  filters: Record<string, unknown>,
  defaultFilters: Record<string, unknown>,
): ActiveFilter[] {
  const active: ActiveFilter[] = [];

  for (const [key, value] of Object.entries(filters)) {
    if (UTILITY_KEYS.includes(key)) continue;

    const defaultValue = defaultFilters[key];
    if (
      value === defaultValue ||
      value === '' ||
      value === null ||
      value === undefined
    )
      continue;

    const label = FILTER_LABELS[key] || normalizeSnakeCase(key);
    const displayValue = resolveDisplayValue(key, String(value));

    active.push({ key, label, displayValue });
  }

  return active;
}

export function getActiveFilterCount(
  filters: Record<string, unknown>,
  defaultFilters: Record<string, unknown>,
): number {
  return getActiveFilters(filters, defaultFilters).length;
}
