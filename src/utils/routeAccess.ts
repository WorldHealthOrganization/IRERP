import { ALL_IRCS_ROUTE } from '@/route-names';

const SUPER_ADMIN_ONLY_PREFIXES = [
  '/auth/platform-settings',
  '/auth/news-announcements',
];

const REPORTS_PREFIX = '/auth/reports-and-analytics';

const isUnder = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

/** Pages only a super admin may open (platform configuration, all IRCs, news & announcements). */
export const isSuperAdminOnlyPath = (pathname: string) =>
  isUnder(pathname, ALL_IRCS_ROUTE) ||
  SUPER_ADMIN_ONLY_PREFIXES.some((prefix) => isUnder(pathname, prefix));

/** Reports are for super admins and the admins / secretary admins of an IRC. */
export const isReportsPath = (pathname: string) =>
  isUnder(pathname, REPORTS_PREFIX);
