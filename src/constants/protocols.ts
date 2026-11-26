import { IconWalk } from '@tabler/icons-react';
import { kebabToSnakeCase } from '@utils/stringUtils';

export enum PROTOCOL_FORM_ROUTE_STEPS {
  ABOUT_YOUR_RESEARCH = 'about',
  RESEARCH_TEAM_AND_CONTACT_INFO = 'research-team',
  METHODOLOGY = 'methodology',
  ETHICS_AND_RISK_ASSESSMENT = 'ethics',
  IMPLEMENTATION_PLAN = 'implementation-plan',
  SPONSORSHIP_AND_BUDGET = 'sponsorship-budget',
  SUPPORTING_DOCUMENTS = 'supporting-documents',
  PROTOCOL_ROUTING_SUMMARY = 'routing',
}

export const routeStepsKebab = Object.values(PROTOCOL_FORM_ROUTE_STEPS).map(
  kebabToSnakeCase,
);

export enum PROTOCOL_REVIEW_ROUTE_STEPS {
  SUMMARY = 'summary',
  ABOUT_YOUR_RESEARCH = 'about',
  RESEARCH_TEAM_AND_CONTACT_INFO = 'research-team',
  METHODOLOGY = 'methodology',
  ETHICS_AND_RISK_ASSESSMENT = 'ethics',
  IMPLEMENTATION_PLAN = 'implementation-plan',
  SPONSORSHIP_AND_BUDGET = 'sponsorship-budget',
  SUPPORTING_DOCUMENTS = 'supporting-documents',
  PAYMENT = 'payment',
  PROTOCOL_ROUTING_SUMMARY = 'routing',
  REVIEW_AND_APPROVAL = 'review-and-approval',
  POST_APPROVAL = 'post-approval',
}

export const PROTOCOL_FORM_STEPS_MAP: {
  [key in PROTOCOL_FORM_ROUTE_STEPS]: string;
} = {
  about: 'aboutYourResearch',
  'research-team': 'researchTeamAndContactInfo',
  methodology: 'methodology',
  ethics: 'ethicsAndRiskAssessment',
  'implementation-plan': 'implementationPlan',
  'sponsorship-budget': 'sponsorshipAndBudget',
  'supporting-documents': 'supportingDocuments',
  routing: 'protocolRoutingSummary',
};

export const PROTOCOL_FORM_STEPS_TITLE = {
  [PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH]:
    'protocols.steps.aboutYourResearch.title',
  [PROTOCOL_FORM_ROUTE_STEPS.RESEARCH_TEAM_AND_CONTACT_INFO]:
    'protocols.steps.researchTeams.title',
  [PROTOCOL_FORM_ROUTE_STEPS.METHODOLOGY]: 'protocols.steps.methodology.title',
  [PROTOCOL_FORM_ROUTE_STEPS.ETHICS_AND_RISK_ASSESSMENT]:
    'protocols.steps.ethicsAndRisk.title',
  [PROTOCOL_FORM_ROUTE_STEPS.IMPLEMENTATION_PLAN]:
    'protocols.steps.implementationPlan.title',
  [PROTOCOL_FORM_ROUTE_STEPS.SPONSORSHIP_AND_BUDGET]:
    'protocols.steps.sponsorAndBudget.title',
  [PROTOCOL_FORM_ROUTE_STEPS.SUPPORTING_DOCUMENTS]:
    'protocols.steps.supportingDocument.title',
  [PROTOCOL_FORM_ROUTE_STEPS.PROTOCOL_ROUTING_SUMMARY]:
    'protocols.steps.protocolRoutingSummary.title',
};

export enum PROTOCOL_FORM_SUBMISSION_TYPE {
  INITIAL = 'initial',
  UNDER_REVIEW = 'review',
  SCREENING = 'screening',
  UPDATE = 'update',
  APPROVED = 'approved',
  INACTIVE = 'inactive',
  REJECTED = 'rejected',
  AMENDMENT = 'amendment',
  WITHDRAWN = 'withdrawn',
  SUSPENDED = 'suspended',
  TERMINATED = 'terminated',
}

//?  RESEARCH TEAM  AND CONTACT INFO

export enum RESEARCH_TEAM_MEMBER_ROLE {
  SUPERVISORS = 'supervisor',
  PRINCIPAL_INVESTIGATOR = 'principal_investigator',
  CO_PRINCIPAL_INVESTIGATOR = 'co_principal_investigator',
  CO_INVESTIGATOR = 'co_investigator',
  PUBLIC_CONTACT_PERSON = 'public_contact_person',
  SCIENTIFIC_CONTACT_PERSON = 'scientific_contact_person',
}

export enum RESEARCH_TEAM_CONTACT_CHOICES {
  USE_MY_DETAILS = 'use_my_details',
  USE_PI_DETAILS = 'use_pi_details',
  USE_CO_DETAILS = 'use_other_member_details',
  ENTER_MANUALLY = 'enter_manually',
}

export const RESEARCH_TEAM_CONTACT_OPTIONS = [
  {
    value: RESEARCH_TEAM_CONTACT_CHOICES.USE_MY_DETAILS,
    label: 'Use my details',
  },
  {
    value: RESEARCH_TEAM_CONTACT_CHOICES.USE_PI_DETAILS,
    label: "Use PI's details",
  },
  {
    value: RESEARCH_TEAM_CONTACT_CHOICES.USE_CO_DETAILS,
    label: 'Use one of the Co-PIs/Co-Investigators details',
  },
  {
    value: RESEARCH_TEAM_CONTACT_CHOICES.ENTER_MANUALLY,
    label: 'Enter manually',
  },
];

export const REIMBURSEMENT_OPTIONS = [
  { label: 'Yes – Monetary', value: 'yes_monetary' },
  { label: 'Yes – Non-Monetary', value: 'yes_non_monetary' },
  { label: 'Yes-Both', value: 'yes_both' },
  { label: 'None', value: 'none' },
];

export const ANTICIPATED_BENIFITS_OPTIONS = [
  { label: 'None', value: 'none' },
  {
    label: 'Direct benefits to participants',
    value: 'direct_benefits_to_participants',
  },
  {
    label: 'Generalizable knowledge about participants’ condition/disorder',
    value: 'knowledge_about_participants_condition',
  },
  {
    label: 'Generalizable knowledge about disease/condition under study',
    value: 'knowledge_about_disease_under_study',
  },
];

export const PARTICIPANT_COST_BEARER_OPTIONS = [
  { label: 'Not Applicable', value: 'not_applicable' },
  { label: 'PI', value: 'pi' },
  { label: 'Institution', value: 'institution' },
  { label: 'Sponsor', value: 'sponsor' },
  {
    label: 'Research Participants',
    value: 'research_participants',
  },
  { label: 'Other', value: 'other' },
];

export const SAE_COMPENSATION_OPTIONS = [
  { label: 'Not Applicable', value: 'not_applicable' },
  { label: 'No', value: 'no' },
  { label: 'Yes - via Insurance', value: 'yes_via_insurance' },
  {
    label: 'Yes - from Project Grant',
    value: 'yes_from_project_grant',
  },
  {
    label: 'Yes - Institutional/Corpus Fund',
    value: 'yes_from_institutional_corpus_fund',
  },
  { label: 'Yes - Sponsor', value: 'yes_from_sponsor' },
];
export const INTERVENTIONAL_STUDY_DESIGN_TYPE_OPTIONS = [
  { label: 'Single arm trial', value: 'single_arm_trial' },
  {
    label: 'Randomized parallel group trial',
    value: 'randomized_parallel_group_trial',
  },
  {
    label: 'Randomized parallel group, placebo controlled trial',
    value: 'randomized_parallel_group_placebo_controlled_trial',
  },
  {
    label: 'Randomized parallel group, active controlled trial',
    value: 'randomized_parallel_group_active_controlled_trial',
  },
  {
    label: 'Randomized parallel group, multiple arm trial',
    value: 'randomized_parallel_group_multiple_arm_trial',
  },
  { label: 'Randomized crossover trial', value: 'randomized_crossover_trial' },
  { label: 'Cluster randomized trial', value: 'cluster_randomized_trial' },
  { label: 'Randomized factorial trial', value: 'randomized_factorial_trial' },
  {
    label: 'Non-randomized, placebo controlled trial',
    value: 'non_randomized_placebo_controlled_trial',
  },
  {
    label: 'Non-randomized, active controlled trial',
    value: 'non_randomized_active_controlled_trial',
  },
  {
    label: 'Non-randomized multiple arm trial',
    value: 'non_randomized_multiple_arm_trial',
  },
];

export const OBSERVATIONAL_STUDY_DESIGN_TYPE_OPTIONS = [
  { label: 'Cross-sectional', value: 'cross_sectional' },
  { label: 'Case-control', value: 'case_control' },
  { label: 'Cohort prospective', value: 'cohort_prospective' },
  { label: 'Cohort retrospective', value: 'cohort_retrospective' },
  { label: 'Retrospective Review', value: 'retrospective_review' },
  { label: 'Systematic review', value: 'systematic_review' },
  { label: 'Qualitative', value: 'qualitative' },
  { label: 'Mixed methods', value: 'mixed_methods' },
  { label: 'Any other (specify)', value: 'OTHER' },
];

export enum STUDY_DESIGN_TYPES {
  INTERVENTIONAL = 'interventional',
  OBSERVATIONAL = 'observational',
}

export enum PROTOCOL_STATUS {
  DRAFT = 'draft',
  INITIAL_SCREENING = 'under_initial_screening',
  PENDING_APPROVAL = 'pending_approval',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  WITHDRAWN = 'withdrawn',
  SUSPENDED = 'suspended',
  TERMINATED = 'terminated',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
  IN_PROGRESS = 'in_progress',
  IN_ACTIVE = 'inactive',
  RESUBMISSION_REQUESTED = 'resubmission_requested',
  SHARED = 'shared',

  REVIEW_COMPLETED = 'review_completed',
}

export enum ASSIGNED_PROTOCOL_STATUS {
  IN_PROGRESS = 'assigned_in_progress',
  REVIEW_COMPLETED = 'assigned_review_completed',
}

export enum PROTOCOL_STAGES {
  INITIAL_SUBMISSION = 'initial_submission',
  PENDING_RESUBMISSION = 'pending_resubmission',
  REVISED_RESUBMISSION = 'revised_resubmission',
  UNDER_CHAIRMAN_REVIEW = 'under_chairman_review',
}

export const PROTOCOL_REVIEW_STAGE_TITLE = {
  [PROTOCOL_STAGES.INITIAL_SUBMISSION]:
    'protocolReview.topbar.stages.initialSubmission',
  [PROTOCOL_STAGES.PENDING_RESUBMISSION]:
    'protocolReview.topbar.stages.pendingResubmission',
  [PROTOCOL_STAGES.REVISED_RESUBMISSION]:
    'protocolReview.topbar.stages.revisedResubmission',
  [PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW]:
    'protocolReview.topbar.stages.underChairmanReview',
};

export const PROTOCOL_FILTER_TABS = [
  {
    path: 'new_submission',
    label: 'New Submission',
  },
  {
    path: PROTOCOL_STATUS.DRAFT,
    label: 'Draft',
  },
  {
    path: PROTOCOL_STATUS.INITIAL_SCREENING,
    label: 'Screening',
  },
  {
    path: PROTOCOL_STATUS.RESUBMISSION_REQUESTED,
    label: 'Resubmission Requested',
  },
  { path: PROTOCOL_STATUS.UNDER_REVIEW, label: 'Under Review' },
  { path: PROTOCOL_STATUS.APPROVED, label: 'Approved' },
  {
    path: PROTOCOL_STATUS.COMPLETED,
    label: 'Completed',
  },
  { path: PROTOCOL_STATUS.IN_ACTIVE, label: 'Withdrawn/Termination' },
];

export enum IRC_PROTOCOL_STATUS {
  INITIAL_SCREENING = 'initial_screening',
}

export const MY_PROTOCOL_FILTER_TABS = [
  {
    path: PROTOCOL_STATUS.IN_PROGRESS,
    label: 'In Progress',
  },

  { path: PROTOCOL_STATUS.APPROVED, label: 'Approved' },
  {
    path: PROTOCOL_STATUS.COMPLETED,
    label: 'Completed',
  },
  { path: PROTOCOL_STATUS.IN_ACTIVE, label: 'Withdrawn/Termination' },
];
// admin and secretery
export const ADMIN_AND_SECRETERY_TABS = [
  {
    path: 'new_submission',
    label: 'New Submission',
  },
  {
    path: IRC_PROTOCOL_STATUS.INITIAL_SCREENING,
    label: 'Screening',
  },
  {
    path: PROTOCOL_STATUS.RESUBMISSION_REQUESTED,
    label: 'Resubmission Requested',
  },
  {
    path: PROTOCOL_STATUS.UNDER_REVIEW,
    label: 'Under Review',
  },
  { path: PROTOCOL_STATUS.APPROVED, label: 'Approved' },
  {
    path: PROTOCOL_STATUS.COMPLETED,
    label: 'Completed',
  },
  { path: PROTOCOL_STATUS.IN_ACTIVE, label: 'Withdrawn/Termination' },
  { path: PROTOCOL_STATUS.SHARED, label: 'Shared' },
];

export const MEMBER_TABS = [
  {
    path: PROTOCOL_STATUS.UNDER_REVIEW,
    label: 'Under Review',
  },
  {
    path: 'secretery',
    label: 'Review Completed',
  },
];
export const CHAIRMAN_TABS = [
  {
    path: PROTOCOL_STATUS.UNDER_REVIEW,
    label: 'Under Review',
  },
  {
    path: PROTOCOL_STATUS.REVIEW_COMPLETED,
    label: 'Review Completed',
  },
  { path: PROTOCOL_STATUS.APPROVED, label: 'Approved' },
  { path: PROTOCOL_STATUS.REJECTED, label: 'Rejected' },
];
export const ASSIGNED_PROTOCOL_TABS: {
  path: ASSIGNED_PROTOCOL_STATUS | 'all';
  label: string;
}[] = [
  { path: 'all', label: 'All' },
  {
    path: ASSIGNED_PROTOCOL_STATUS.IN_PROGRESS,
    label: 'In Progress',
  },

  {
    path: ASSIGNED_PROTOCOL_STATUS.REVIEW_COMPLETED,
    label: 'Review Completed',
  },
];

export enum PAYMENT_STATUS {
  PENDING = 'pending',
  VERIFIED = 'verified',
  CANCELLED = 'cancelled',
  INVALID = 'invalid',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export const PAYMENT_STATUS_LABELS = {
  [PAYMENT_STATUS.PENDING]: 'Pending',
  [PAYMENT_STATUS.VERIFIED]: 'Verified',
  [PAYMENT_STATUS.CANCELLED]: 'Cancelled',
  [PAYMENT_STATUS.INVALID]: 'Invalid',
  [PAYMENT_STATUS.COMPLETED]: 'Received',
  [PAYMENT_STATUS.FAILED]: 'Failed',
};

export const PAYMENT_STATUS_OPTIONS = [
  {
    value: 'pending',
    label: 'Pending',
    disabled: true,
  },
  {
    value: 'verified',
    label: 'Verified',
  },
  {
    value: 'invalid',
    label: 'Invalid',
  },
  {
    value: 'failed',
    label: 'Failed',
  },
  {
    value: 'cancelled',
    label: 'Cancelled',
  },
];

export enum ROLES {
  SUPERUSER = 'superuser',
  SUPERVISOR = 'supervisor',
  PRINCIPAL_INVESTIGATOR = 'principal_investigator',
  CO_PRINCIPAL_INVESTIGATOR = 'co_principal_investigator',
  CO_INVESTIGATOR = 'co_investigator',
  SUBMITTER = 'submitter',
  REVIEWER = 'reviewer',
  PUBLIC_CONTACT_PERSON = 'public_contact_person',
  SCIENTIFIC_CONTACT_PERSON = 'scientific_contact_person',
  ASSISTANT_SECRETARY = 'assistant_secretary',
  SECRETARY = 'secretary',
  ADMIN_SECRETARY = 'admin_secretary',
  CHAIRMAN = 'chairman',
  ADMIN = 'admin',

  SITE_ASSISTANT_SECRETARY = 'site_assistant_secretary',
  SITE_SECRETARY = 'site_secretary',
  SITE_ADMIN_SECRETARY = 'site_admin_secretary',
  SITE_CHAIRMAN = 'site_chairman',
  SITE_ADMIN = 'site_admin',

  PUBLIC = 'public',
}

export enum PROTOCOL_REVIEWER_ROLES {
  REVIEWER = 'reviewer',
  ASSISTANT_SECRETARY = 'assistant_secretary',
}

export enum PROTOCOL_REVIEW_STATUS {
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

export enum PROTOCOL_REVIEWER_STATUS {
  INVITED = 'invited',
  ACCEPTED = 'accepted', // Active reviewer otherwise inactive reviewer
  DECLINED = 'declined',
  INACTIVE = 'inactive',
  ASSIGNED = 'assigned',
  UNASSIGNED = 'unassigned',
}

export const PROTOCOL_REVIEW_TABS = {
  [PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY]: 'protocolReview.tabs.summary.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH]:
    'protocolReview.tabs.aboutResearch.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.RESEARCH_TEAM_AND_CONTACT_INFO]:
    'protocolReview.tabs.researchTeam.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.METHODOLOGY]:
    'protocolReview.tabs.methodology.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.ETHICS_AND_RISK_ASSESSMENT]:
    'protocolReview.tabs.ethics.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.IMPLEMENTATION_PLAN]:
    'protocolReview.tabs.implementationPlan.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.SPONSORSHIP_AND_BUDGET]:
    'protocolReview.tabs.sponsorShip.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.SUPPORTING_DOCUMENTS]:
    'protocolReview.tabs.supportingDocuments.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.PAYMENT]: 'protocolReview.tabs.payment.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.PROTOCOL_ROUTING_SUMMARY]:
    'protocolReview.tabs.protocolRoutingSummary.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.REVIEW_AND_APPROVAL]:
    'protocolReview.tabs.review.title',

  [PROTOCOL_REVIEW_ROUTE_STEPS.POST_APPROVAL]: 'postApproval.title',
};

export enum PROTOCOL_REVIEW_TYPES {
  EXEMPT_FROM_REVIEW = 'exempt_from_review',
  EXPEDITED_REVIEW = 'expedited_review',
  FULL_BOARD_REVIEW = 'full_board_review',
}

export enum PROTOCOL_DECISION_TYPES {
  APPROVED = 'approved',
  MAJOR_REVISION = 'major_revision',
  MINOR_REVISION = 'minor_revision',
  DECLINE = 'decline',
}

export const PROTOCOL_POST_APPROVAL_CARDS = [
  {
    id: 'amendment-requests',
    title: 'postApproval.amendmentRequests.title',
    desc: 'postApproval.amendmentRequests.desc',
    icon: IconWalk,
  },
];

export enum POST_APPROVAL_REPORT_TYPES {
  FINAL_REPORT = 'final_report',
  DEVIATION_REPORT = 'deviation_report',
  PROGRESS_REPORT = 'progress_report',
  SAE_REPORT = 'sae_report',
  AMENDMENT_REPORT = 'amendment_report',
  MONITORING_VISIT = 'monitoring_visit',
}

export enum POST_APPROVAL_SAE_REPORT_TYPES {
  INITIAL = 'initial',
  FOLLOWUP = 'follow_up',
  FINAL = 'final',
}

export enum POST_APPROVAL_REPORT_ROUTE_TYPES {
  AMENDMENT_REQUESTS = 'amendment-requests',
  MONITORING_VISITS = 'monitoring-visit',
  PROTOCOL_DEVIATIONS = 'protocol-deviations',
  SERIOUS_ADVERSE_EVENTS = 'serious-adverse-events',
  PROGRESS_REPORTS = 'progress-reports',
  FINAL_REPORT = 'final-report',
}

export const PROTOCOL_POST_APPROVAL_TAB_TITLE = {
  [POST_APPROVAL_REPORT_ROUTE_TYPES.AMENDMENT_REQUESTS]:
    'postApproval.amendmentRequests.title',

  [POST_APPROVAL_REPORT_ROUTE_TYPES.MONITORING_VISITS]:
    'postApproval.monitoringVisits.title',

  [POST_APPROVAL_REPORT_ROUTE_TYPES.PROTOCOL_DEVIATIONS]:
    'postApproval.protocolDeviations.title',

  [POST_APPROVAL_REPORT_ROUTE_TYPES.SERIOUS_ADVERSE_EVENTS]:
    'postApproval.protocolSAEs.title',

  [POST_APPROVAL_REPORT_ROUTE_TYPES.PROGRESS_REPORTS]:
    'postApproval.progressReports.title',

  [POST_APPROVAL_REPORT_ROUTE_TYPES.FINAL_REPORT]:
    'postApproval.protocolFinalReports.title',
};

export const PROTOCOL_REPORT_CARDS = [
  {
    id: POST_APPROVAL_REPORT_ROUTE_TYPES.AMENDMENT_REQUESTS,
    title:
      PROTOCOL_POST_APPROVAL_TAB_TITLE[
        POST_APPROVAL_REPORT_ROUTE_TYPES.AMENDMENT_REQUESTS
      ],
    desc: 'postApproval.amendmentRequests.desc',
    icon: IconWalk,
    key: 'amendment_report',
  },
  {
    id: POST_APPROVAL_REPORT_ROUTE_TYPES.MONITORING_VISITS,
    title:
      PROTOCOL_POST_APPROVAL_TAB_TITLE[
        POST_APPROVAL_REPORT_ROUTE_TYPES.MONITORING_VISITS
      ],
    desc: 'postApproval.monitoringVisits.desc',
    icon: IconWalk,
    key: 'monitoring_report',
  },
  {
    id: POST_APPROVAL_REPORT_ROUTE_TYPES.PROTOCOL_DEVIATIONS,
    title:
      PROTOCOL_POST_APPROVAL_TAB_TITLE[
        POST_APPROVAL_REPORT_ROUTE_TYPES.PROTOCOL_DEVIATIONS
      ],
    desc: 'postApproval.protocolDeviations.desc',
    icon: IconWalk,
    key: 'deviation_report',
  },
  {
    id: POST_APPROVAL_REPORT_ROUTE_TYPES.SERIOUS_ADVERSE_EVENTS,
    title:
      PROTOCOL_POST_APPROVAL_TAB_TITLE[
        POST_APPROVAL_REPORT_ROUTE_TYPES.SERIOUS_ADVERSE_EVENTS
      ],
    desc: 'postApproval.protocolSAEs.desc',
    icon: IconWalk,
    key: 'sae_report',
  },
  {
    id: POST_APPROVAL_REPORT_ROUTE_TYPES.PROGRESS_REPORTS,
    title:
      PROTOCOL_POST_APPROVAL_TAB_TITLE[
        POST_APPROVAL_REPORT_ROUTE_TYPES.PROGRESS_REPORTS
      ],
    desc: 'postApproval.progressReports.desc',
    icon: IconWalk,
    key: 'progress_report',
  },
  {
    id: POST_APPROVAL_REPORT_ROUTE_TYPES.FINAL_REPORT,
    title:
      PROTOCOL_POST_APPROVAL_TAB_TITLE[
        POST_APPROVAL_REPORT_ROUTE_TYPES.FINAL_REPORT
      ],
    desc: 'postApproval.protocolFinalReports.desc',
    icon: IconWalk,
    key: 'final_report',
  },
];

export const EVENT_TYPE_OPTIONS = [
  {
    label: 'In-Person',
    value: 'in_person',
  },
  {
    label: 'Virtual',
    value: 'virtual',
  },
  {
    label: 'Hybrid',
    value: 'hybrid',
  },
];

export enum PROTOCOL_SUBMISSION_TYPE {
  NEW_SUBMISSION = 'new_submission',
  AMENDMENT = 'amendment_report',
  SAE = 'sae_report',
  PROGRESS = 'progress_report',
  FINAL = 'final_report',
  DEVIATION = 'deviation_report',
}

export const SUBMISSION_TYPE_OPTIONS = [
  { value: PROTOCOL_SUBMISSION_TYPE.NEW_SUBMISSION, label: 'New Submission' },
  { value: PROTOCOL_SUBMISSION_TYPE.AMENDMENT, label: 'Amendment' },
  { value: PROTOCOL_SUBMISSION_TYPE.SAE, label: 'SAE' },
  { value: PROTOCOL_SUBMISSION_TYPE.PROGRESS, label: 'Progress Report' },
  { value: PROTOCOL_SUBMISSION_TYPE.FINAL, label: 'Final Report' },
  { value: PROTOCOL_SUBMISSION_TYPE.DEVIATION, label: 'Deviation' },
];
