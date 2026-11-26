export const INITIAL_FILTERS = {
  researcher: '',
  pi: '',
  public_title: '',
  sponsorShip: '',
  review_type: '',
  payment_fee: '',
  study_site: '',
  submission_from_date: '',
  submission_to_date: '',
  approval_from_date: '',
  approval_to_date: '',
  rejected_from_date: '',
  rejected_to_date: '',
  completed_from_date: '',
  completed_to_date: '',
  keywords: '',
  is_student_research: null,
};

// All user-controllable protocol filters, reset together by "Clear Filters"
export const PROTOCOL_CLEAR_FILTERS = {
  pi: '',
  action: '',
  study_type: '',
  submission_type: '',
  protocol_status: '',
  submission_from_date: '',
  submission_to_date: '',
  review_type: '',
  is_student_research: '',
  province: '',
};

// Dropdown options
export const REVIEW_TYPE_OPTIONS = [
  { value: 'exemption', label: 'Exemption' },
  { value: 'expedited', label: 'Expedited' },
  { value: 'full-board', label: 'Fullboard' },
];

export const STUDENT_RESEARCH_OPTIONS = [
  { value: 'true', label: 'Yes' },
  { value: 'false', label: 'No' },
];

export const PAYMENT_STATUS_OPTIONS = [
  { value: 'submission', label: 'Submission' },
  { value: 'approval', label: 'Approval' },
  { value: 'completion', label: 'Completion' },
  { value: 'rejection', label: 'Rejection' },
];
