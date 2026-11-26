const __IRC_ROLES__ = [
  {
    label: 'Admin',
    value: 'admin',
    order: 2,
  },
  {
    label: 'Chairperson',
    value: 'chairman',
    order: 1,
  },
  {
    label: 'Member',
    value: 'member',
    order: 4,
  },
  {
    label: 'Secretary',
    value: 'secretary',
    order: 3,
  },
];

const __ADDITIONAL_IRC_ROLES__ = [
  {
    label: 'Secretary & Admin',
    value: 'secretary_admin',
    order: 5,
  },
];

const __INSTITUTE_NATURE__ = [
  {
    label: 'Public (Government)',
    value: 'public',
  },
  {
    label: 'Private (For-Profit)',
    value: 'private_profit',
  },
  {
    label: 'Private (Not-for-profit)',
    value: 'private_non_profit',
  },
];

// IRC Status
const __IRC_STATUS__ = [
  { path: 'pending_approval', label: 'Pending Approval' },
  { path: 'active', label: 'Active' },
  { path: 'inactive', label: 'Inactive' },
  { path: 'rejected', label: 'Rejected' },
];
//HAS_INFORMED_CONSENT
export const __HAS_INFORMED_CONSENT__ = [
  { value: 'yes_required', label: 'Yes Required' },
  { value: 'not_applicable', label: 'Not Applicable' },
  { value: 'waiver', label: 'Waiver of Consent Sought' },
];

//PROTOCOL status
const __PROTOCOL_STATUS__LIST__ = [
  {
    path: 'in_progress',
    label: 'In Progress',
  },

  // { path: 'pending_approval', label: 'Under Review' },
  { path: 'approved', label: 'Approved' },
  {
    path: 'approved',
    label: 'Completed',
  },
  { path: 'rejected', label: 'Rejected' },
];
// Pagination
const __DEFAULT_PAGE_INDEX__ = 0;
const __DEFAULT_PAGE_SIZE__ = 20;

const __MAX_ACCEPTED_FILES__ = 5;
const __MAX_ACCEPTED_FILE_SIZE__ = 10000000;

// Accepted File Type Extensions
const ___ACCEPTED_IMAGE_EXTENSIONS__ = [
  '.png',
  '.jpeg',
  '.svg',
  '.heic',
  '.jpg',
];
const ___ACCEPTED_FILE_EXTENSIONS__ = ['.pdf', '.doc', '.docx'];
const ___ACCEPTED_WORD_FILE_EXTENSIONS__ = ['.doc', '.docx'];
const ___ACCEPTED_PDF_FILE_EXTENSIONS__ = ['.pdf'];
const ___ACCEPTED_VIDEO_EXTENSIONS__ = ['.mp4', '.webm', '.mov'];

// payment methods
export const __PAYMENT_METHODS__ = ['bank_transfer', 'manual_deposit'];
export const __CURRENCIES__ = ['NPR'];
export const __EMAIL_REGEX__ = new RegExp(
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  'gi',
);
export const __COMMENT_NESTING__ = 1;
/**
 *
 * All Constants
 *
 */
export const CONSTANTS = {
  __IRC_ROLES__,
  __ROLES__: [
    {
      label: 'Super Admin',
      value: 'super_admin',
    },
    {
      label: 'Researcher',
      value: 'researcher',
    },
  ],
  // IRC Configs
  __ADDITIONAL_IRC_ROLES__,
  __INSTITUTE_NATURE__,
  __IRC_STATUS__,
  // Pagination Configs
  __DEFAULT_PAGE_INDEX__,
  __DEFAULT_PAGE_SIZE__,

  __MAX_ACCEPTED_FILES__,
  __MAX_ACCEPTED_FILE_SIZE__,
  // Accepted File Type Extensions
  ___ACCEPTED_IMAGE_EXTENSIONS__,
  ___ACCEPTED_WORD_FILE_EXTENSIONS__,
  ___ACCEPTED_PDF_FILE_EXTENSIONS__,
  ___ACCEPTED_FILE_EXTENSIONS__,
  ___ACCEPTED_VIDEO_EXTENSIONS__,

  // times
  __OTP_COOLDOWN_TIME__: 300,
  __EMAIL_COOLDOWN_TIME__: 120,
  __EMAIL_TOKEN_EXPIRY__: 48 * 60 * 60, // user email verification
  __EMAIL_RESET_TOKEN_EXPIRY__: 48 * 60 * 60, // password reset verification in minutes
  __LOGIN_ATTEMPTS_TIMEOUT__: 3,

  __APP__: {
    tokenKey: 'irerp_access',
    refreshTokenKey: 'irerp_refresh',
  },

  __PAYMENT_METHODS__,
  __CURRENCIES__,
  __EMAIL_REGEX__,
  __COMMENT_NESTING__,
};
