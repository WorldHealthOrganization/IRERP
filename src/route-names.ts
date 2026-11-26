export const EXPLORE_REGISTRIES_ROUTE_WITH_TYPE = '/explore-registries/:type';
export const AUTH_EXPLORE_REGISTRIES_ROUTE_WITH_TYPE =
  '/auth/explore-registries/:type';
export const AUTH_EXPLORE_REGISTRIES_ROUTE = '/auth/explore-registries';
export const EXPLORE_REGISTRIES_ROUTE = '/explore-registries';
export const INSTITUTES_ROUTE = 'institutes';
export const EXPLORE_REGISTRIES_INSTITUTES_DETAIL_ROUTE =
  '/explore-registries/institutes/:instituteId';
export const AUTH_EXPLORE_REGISTRIES_INSTITUTES_DETAIL_ROUTE =
  '/auth/explore-registries/institutes/:instituteId';
export const IRC_REGISTRY_ROUTE = 'irc-registry';
export const MEMBERS_REGISTRY_ROUTE = 'member-registry';
export const RESEARCHERS_REGISTRY_ROUTE = 'researchers-registry';
export const RESEARCH_REGISTRY_ROUTE = 'research-registry';
export const RESEARCH_REGISTRY_DETAIL_ROUTE = 'research-registry/:id';
export const TERMS_AND_CONDITION_ROUTE = '/terms-of-use';
export const PRIVACY_AND_POLICY = '/privacy-policy';
export const ANNOUNCEMENT_ROUTE = '/news-announcements';
export const FAQ_ROUTE = '/faqs';
export const ABOUT_ROUTE = '/about';
export const CONTACT_US_ROUTE = '/contact-us';
export const ANNOUNCEMENT_DETAIL_ROUTE = '/news-announcements/:id/detail';
export const GET_STARTED_ROUTE = '/get-started';
export const LOGIN_ROUTE = '/login';
export const FORGOT_PASSWORD_ROUTE = '/forgot-password';
export const PASSWORD_RESET_ROUTE = '/password-reset';
export const VERIFY_USER_ROUTE = '/verify-user';
export const VERIFY_LOGIN_OTP_ROUTE = '/verify-login-otp';
export const REGISTER_ROUTE = '/register';
export const VERIFY_ACCOUNT_ROUTE = '/verify-account';
export const VERIFY_ACCOUNT_FAIL_ROUTE = '/verification-link-expired';
export const RESET_PASSWORD_LINK_EXPIRED_ROUTE = '/reset-password-link-expired';
export const EMAIL_VERIFIED = '/email-verified';
export const PASSWORD_SUCCESS = '/password-success';
export const RESET_PASSWORD = '/reset-password';
export const COMPLETE_PROFILE_ROUTE = '/complete-profile/:step';
// Edit profile route
export const EDIT_PROFILE_ROUTE = '/edit-profile/:step';
export const IRC_GET_STARTED = '/irc/get-started';
export const COMPLETE_REGISTER_IRC = ':type/:step';
export const COMPLETE_REGISTER_IRC_FULL_ROUTE = `/irc/` + COMPLETE_REGISTER_IRC;
export const AUTH_DASHBOARD = '/auth/dashboard';
export const AUTH_ASSIGNED_PROTOCOLS_MODULE = '/auth/assigned-protocols';
export const AUTH_TRAINING_ROUTE = '/auth/training';
export const CHAIRMAN_DASHBOARD_ROUTE: string =
  '/auth/dashboard/chairman-dashboard';
export const HEALTH_DASHBOARD_ROUTE: string =
  '/auth/dashboard/health-dashboard';
export const SUPERADMIN_DASHBOARD_ROUTE: string = '/auth/super-admin/dashboard';
export const IRC_MEMBER_DASHBOARD_ROUTE: string =
  '/auth/dashboard/irc-member-dashnboard';
export const IRC_DASHBOARD_ROUTE = '/auth/dashboard';
export const AUTH_USERS = '/auth/users';
// Account Management route
export const AUTH_ACCOUNT_MANAGEMENT_ROUTE = '/auth/account-management';
// Irc review route
export const AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE = '/auth/irc/:id/:type';
export const AUTH_IRC_REGISTER_REVIEW_ROUTE = '/auth/irc/:id';
// export const AUTH_IRC_ADMIN_MANAGE_IRC_ROUTE = '/auth/my-irc';
export const AUTH_IRC_SUMMARY_ROUTE = 'summary';
export const AUTH_IRC_DETAIL_ROUTE = 'irc-details';
export const AUTH_REASEARCH_PROFILE_ROUTE = 'research-profile';
export const AUTH_IRC_MEMBER_ROUTE = 'membership';
export const AUTH_IRC_SUPPORTING_DOCUMENTS_ROUTE = 'documents';
export const AUTH_PHYSICAL_VISIT_ROUTE = 'physical-visit';

export const AUTH_USER_PROFILE = '/auth/user/profile';
export const SUPERADMIN_ANNOUNCEMENT_ROUTE = '/auth/news-announcements';
export const SUPERADMIN_ANNOUNCEMENT_DETAIL_ROUTE =
  '/auth/news-announcements/:id/detail-page';
export const SUPERADMIN_ANNOUNCEMENT_FORM_ROUTE = `/auth/news-announcements/announcement-form`;
export const SUPERADMIN_ANNOUNCEMENT_EDIT_FORM_ROUTE =
  '/auth/news-announcements/:id/announcement-form';
// All IRCs route
export const ALL_IRCS_ROUTE = '/auth/ircs';
// Settings
export const AUTH_SETTINGS = '/auth/platform-settings/';
export const AUTH_SETTINGS_DESIGNATION =
  '/auth/platform-settings/fields/designation';
export const AUTH_SETTINGS_ACCREDIATING_AGENCY =
  '/auth/platform-settings/fields/accrediating-agencies';
export const AUTH_SETTINGS_DEPARTMENT =
  '/auth/platform-settings/fields/department';
export const AUTH_SETTINGS_EXPERTISE =
  '/auth/platform-settings/fields/technical-expertises';
export const AUTH_SETTINGS_DEGREE = '/auth/platform-settings/fields/degree';
export const AUTH_SETTINGS_INSTITUTIONS_TYPE =
  '/auth/platform-settings/fields/institutions-type';
export const AUTH_SETTINGS_INSTITUTION =
  '/auth/platform-settings/fields/institutions';
export const AUTH_SETTINGS_TRANING_CERTIFICATES =
  '/auth/platform-settings/fields/training-certificates';
export const AUTH_SETTINGS_WORKING_STATUS = '/auth/settings/working-status';
export const AUTH_SETTINGS_BRANDING = '/auth/platform-settings';
export const AUTH_SETTINGS_PROTOCOLS_SETTING =
  '/auth/platform-settings/protocol-setting';
export const AUTH_PROTOCOLS_PAYMENT_SETTING =
  '/auth/platform-settings/payment-setting';
export const AUTH_PROTOCOLS_USD_PAYMENT_SETTING =
  '/auth/platform-settings/usd-payment-setting';
export const AUTH_SETTINGS_GENERAL_SETTING =
  '/auth/platform-settings/general-setting';

export const AUTH_SETTINGS_IRC_APPROVAL =
  '/auth/platform-settings/irc-approval';
export const AUTH_SETTINGS_NOTIFICATION_EMAIL =
  '/auth/platform-settings/notification-email';
export const AUTH_SETTINGS_DYNAMIC_NOTIFICATION =
  '/auth/platform-settings/dynamic-notification';
export const AUTH_SETTINGS_DYNAMIC_NOTIFICATION_UPDATE =
  '/auth/platform-settings/dynamic-notification/:id';
export const AUTH_SETTINGS_DYNAMIC_NOTIFICATION_ADD =
  '/auth/platform-settings/dynamic-notification/add';

export const AUTH_PROTOCOL_SETTINGS = '/auth/platform-settings/protocol-field';
export const AUTH_PROTOCOL_FIELD_SETTINGS =
  '/auth/platform-settings/protocol-field/:setting';
export const AUTH_PROTOCOL_SPONSOR_FIELD =
  '/auth/platform-settings/protocol-field/sponsor-registry';

export const AUTH_SETTINGS_FIELDS = '/auth/platform-settings/fields/';
export const AUTH_SETTINGS_USER_MANAGEMENT =
  '/auth/platform-settings/user-management';
export const AUTH_TERMS_OF_USE_PAGES =
  '/auth/platform-settings/cms-pages/:type';
export const AUTH_PRIVACY_POLICY_PAGES =
  '/auth/platform-settings/cms-pages/:type';

export const ISERROR = '/iserror';
export const AUTH_SETTINGS_AUDIT_LOG = '/auth/platform-settings/audit-log';

// PROTOCOLS
export const AUTH_PROTOCOLS_MODULE = '/auth/protocols/:type/:role?';
export const AUTH_PROTOCOL_FEES_ROUTE = '/auth/protocol-fees';
export const AUTH_PROTOCOL_FEES_DETAIL_ROUTE = '/auth/protocol-fees/:id/detail';

// REVIEWERS
export const AUTH_REVIEWERS_ROUTE = '/auth/reviewers';
export const AUTH_REVIEWER_DETAIL_ROUTE = '/auth/reviewers/:reviewerId';
export const AUTH_REVIEWER_PROTOCOLS_ROUTE =
  '/auth/reviewers/:reviewerId/protocols';

// REVIEWER PAYMENTS
export const AUTH_REVIEWER_PAYMENTS_ROUTE = '/auth/reviewer-payments';
export const AUTH_MY_REVIEW_PAYMENTS_ROUTE = '/auth/my-review-payments';

// NOTIFICATIONS
export const AUTH_NOTIFICATIONS_ROUTE = '/auth/notifications';

export const PROTOCOL_SUBMISSION_FORM_ROUTE =
  '/auth/protocols/submission/:type/:step/:id?';

export const PROTOCOL_REVIEW_ROUTE = '/auth/protocol/:type/:id/:step';
// '/auth/protocol/:type/:id/:step/:report-type?';

export const PROTOCOL_REVIEW_POST_APPROVAL_ROUTE =
  '/auth/protocol-approval/:id/:reportType';
export const PROTOCOL_REVIEW_POST_APPROVAL_FORM_ROUTE =
  '/auth/protocol-approval/:id/:reportType/form/:reportId?';

export const AUTH_MEETING_ROUTE = '/auth/meeting/:ircId';
const AUTH_MEETING_SCHEDULE = '/auth/:type/:id/schedule';
const AUTH_MEETING_SCHEDULE_EDIT = '/auth/meeting/:id/schedule/:meetingId';
const AUTH_MEETING_VIEW = '/auth/meeting/:id/view/:meetingId';
// Draft agenda, then schedule (or confirm the reschedule of) the meeting
const AUTH_MEETING_AGENDA = '/auth/meeting/:id/agenda/:meetingId';
const AUTH_MONITORING_ROUTE = '/auth/monitoring/:ircId';
const AUTH_MONITORING_SCHEDULE = '/auth/monitoring/:id/schedule';
const AUTH_MONITORING_VIEW = '/auth/monitoring/:id/view/:monitoringId';
const AUTH_MONITORING_SCHEDULE_EDIT =
  '/auth/monitoring/:id/schedule/:monitoringId';
const CMS_PAGE_ROUTE = '/cms/:slug';
const AUTH_REPORTS_AND_ANALYTICS_ROUTE =
  '/auth/reports-and-analytics/:reportType/:report?';

export const ROUTEMAP = {
  EXPLORE_REGISTRIES_ROUTE_WITH_TYPE,
  EXPLORE_REGISTRIES_ROUTE,
  INSTITUTES_ROUTE,
  EXPLORE_REGISTRIES_INSTITUTES_DETAIL_ROUTE,
  AUTH_EXPLORE_REGISTRIES_INSTITUTES_DETAIL_ROUTE,
  IRC_REGISTRY_ROUTE,
  MEMBERS_REGISTRY_ROUTE,
  RESEARCHERS_REGISTRY_ROUTE,
  TERMS_AND_CONDITION_ROUTE,
  PRIVACY_AND_POLICY,
  ANNOUNCEMENT_ROUTE,
  FAQ_ROUTE,
  ABOUT_ROUTE,
  CONTACT_US_ROUTE,
  ANNOUNCEMENT_DETAIL_ROUTE,
  RESEARCH_REGISTRY_ROUTE,
  RESEARCH_REGISTRY_DETAIL_ROUTE,
  GET_STARTED_ROUTE,
  LOGIN_ROUTE,
  FORGOT_PASSWORD_ROUTE,
  PASSWORD_RESET_ROUTE,
  VERIFY_USER_ROUTE,
  VERIFY_LOGIN_OTP_ROUTE,
  REGISTER_ROUTE,
  VERIFY_ACCOUNT_ROUTE,
  VERIFY_ACCOUNT_FAIL_ROUTE,
  RESET_PASSWORD_LINK_EXPIRED_ROUTE,
  EMAIL_VERIFIED,
  PASSWORD_SUCCESS,
  RESET_PASSWORD,
  COMPLETE_PROFILE_ROUTE,
  EDIT_PROFILE_ROUTE,
  IRC_GET_STARTED,
  COMPLETE_REGISTER_IRC,
  AUTH_DASHBOARD,
  CHAIRMAN_DASHBOARD_ROUTE,
  HEALTH_DASHBOARD_ROUTE,
  SUPERADMIN_DASHBOARD_ROUTE,
  IRC_MEMBER_DASHBOARD_ROUTE,
  IRC_DASHBOARD_ROUTE,
  AUTH_USERS,
  AUTH_IRC_REGISTER_REVIEW_ROUTE_WITH_TYPE,
  AUTH_IRC_REGISTER_REVIEW_ROUTE,
  // AUTH_IRC_ADMIN_MANAGE_IRC_ROUTE,
  AUTH_USER_PROFILE,
  SUPERADMIN_ANNOUNCEMENT_ROUTE,
  SUPERADMIN_ANNOUNCEMENT_DETAIL_ROUTE,
  SUPERADMIN_ANNOUNCEMENT_FORM_ROUTE,
  SUPERADMIN_ANNOUNCEMENT_EDIT_FORM_ROUTE,
  ALL_IRCS_ROUTE,
  AUTH_IRC_SUMMARY_ROUTE,
  AUTH_IRC_DETAIL_ROUTE,
  AUTH_REASEARCH_PROFILE_ROUTE,
  AUTH_IRC_MEMBER_ROUTE,
  AUTH_IRC_SUPPORTING_DOCUMENTS_ROUTE,
  AUTH_PHYSICAL_VISIT_ROUTE,
  AUTH_SETTINGS,
  AUTH_SETTINGS_DESIGNATION,
  AUTH_SETTINGS_DEPARTMENT,
  AUTH_SETTINGS_EXPERTISE,
  AUTH_SETTINGS_DEGREE,
  AUTH_SETTINGS_INSTITUTIONS_TYPE,
  AUTH_SETTINGS_INSTITUTION,
  AUTH_SETTINGS_TRANING_CERTIFICATES,
  AUTH_SETTINGS_WORKING_STATUS,
  AUTH_SETTINGS_BRANDING,
  AUTH_SETTINGS_GENERAL_SETTING,
  AUTH_SETTINGS_IRC_APPROVAL,
  AUTH_SETTINGS_NOTIFICATION_EMAIL,
  AUTH_SETTINGS_DYNAMIC_NOTIFICATION,
  AUTH_SETTINGS_DYNAMIC_NOTIFICATION_UPDATE,
  AUTH_SETTINGS_DYNAMIC_NOTIFICATION_ADD,
  AUTH_SETTINGS_FIELDS,
  AUTH_SETTINGS_USER_MANAGEMENT,
  ISERROR,
  AUTH_SETTINGS_AUDIT_LOG,
  PROTOCOL_SUBMISSION_FORM_ROUTE,
  PROTOCOL_REVIEW_ROUTE,
  PROTOCOL_REVIEW_POST_APPROVAL_ROUTE,
  PROTOCOL_REVIEW_POST_APPROVAL_FORM_ROUTE,
  AUTH_ACCOUNT_MANAGEMENT_ROUTE,
  AUTH_PROTOCOLS_MODULE,
  AUTH_ASSIGNED_PROTOCOLS_MODULE,
  AUTH_PROTOCOL_FEES_ROUTE,
  AUTH_PROTOCOL_FEES_DETAIL_ROUTE,
  AUTH_REVIEWERS_ROUTE,
  AUTH_REVIEWER_DETAIL_ROUTE,
  AUTH_REVIEWER_PROTOCOLS_ROUTE,
  AUTH_REVIEWER_PAYMENTS_ROUTE,
  AUTH_MY_REVIEW_PAYMENTS_ROUTE,
  AUTH_NOTIFICATIONS_ROUTE,
  AUTH_MEETING_ROUTE,
  AUTH_TRAINING_ROUTE,
  AUTH_EXPLORE_REGISTRIES_ROUTE,
  AUTH_SETTINGS_ACCREDIATING_AGENCY,
  AUTH_SETTINGS_PROTOCOLS_SETTING,
  AUTH_PROTOCOLS_PAYMENT_SETTING,
  AUTH_PROTOCOLS_USD_PAYMENT_SETTING,
  AUTH_TERMS_OF_USE_PAGES,
  AUTH_PRIVACY_POLICY_PAGES,
  AUTH_PROTOCOL_SETTINGS,
  AUTH_PROTOCOL_FIELD_SETTINGS,
  AUTH_PROTOCOL_SPONSOR_FIELD,
  AUTH_MEETING_SCHEDULE,
  AUTH_MEETING_SCHEDULE_EDIT,
  AUTH_MEETING_VIEW,
  AUTH_MEETING_AGENDA,
  AUTH_MONITORING_ROUTE,
  AUTH_MONITORING_VIEW,
  AUTH_MONITORING_SCHEDULE,
  AUTH_MONITORING_SCHEDULE_EDIT,
  CMS_PAGE_ROUTE,
  AUTH_REPORTS_AND_ANALYTICS_ROUTE,
};
