import {
  ADMIN_AND_SECRETERY_TABS,
  CHAIRMAN_TABS,
  MEMBER_TABS,
} from '@/constants/protocols';

export const ROLE_TABS = {
  admin: ADMIN_AND_SECRETERY_TABS,
  secretary: ADMIN_AND_SECRETERY_TABS,
  secretary_admin: ADMIN_AND_SECRETERY_TABS,
  member: MEMBER_TABS,
  chairman: CHAIRMAN_TABS,
} as const;

export type ROLES = keyof typeof ROLE_TABS;

export interface IDefaultQuery {
  status?: string;
  stage?: string;
  tab?: string;
  assigned_irc?: string;
  irc?: string;
  study_type?: string;
  pi?: string;
  query?: string;
  is_student_research?: boolean | null | string;
  date_type?: string;
  review_type?: string;
  sponsorShip?: string;
  protocol_status?: string;
  study_site?: string;
  keywords?: string;
  assigned_secretary?: string | null;
  researcher?: string;
  public_title?: string;
  submission_from_date?: string;
  submission_to_date?: string;
  approval_from_date?: string;
  approval_to_date?: string;
  rejected_from_date?: string;
  rejected_to_date?: string;
  submission_type?: string;
  province?: string;
  /** Secretary to-do chips: mine (needs my action) / waiting (waiting on others) */
  action?: string;
}

export type TFilterTabs = {
  path: string;
  label: string;
}[];
