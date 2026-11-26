import { ROUTEMAP } from '@/route-names';
import { NavLinkProps } from '@mantine/core';
import { createRoutePath } from '@utils/route.utils';
import { ReportParams, ReportTypes } from '../reports.interface';

export const allProtocolsFilters = {
  offset: 0,
  limit: 10,
  query: '',
  from_date: null,
  to_date: null,
  status: '',
  assigned_irc: '',
  site_ircs: '',
  study_type: '',
  research_domain: '',
  research_area: '',
  review_type: '',
  request_type: '',
  sponsors: '',
  payment_status: '',
  year: '',
  irc_name: '',
  date_type: '',
};

export type ReportNav = (
  | (NavLinkProps & {
      to: string;
    })
  | (NavLinkProps & {
      subNav: ReportNav[];
    })
) & { id: string };

export const reportsNav: ReportNav[] = [
  {
    id: 'all-protocols',
    label: 'All Protocols',
    description: 'Reports on All Protocols',
    to: createRoutePath<ReportParams>(
      { reportType: ReportTypes.ALLPROTOCOLS },
      ROUTEMAP.AUTH_REPORTS_AND_ANALYTICS_ROUTE,
    ),
  },
  {
    id: 'research-landscape',
    label: 'Research Landscape',
    description: 'Comprehensive research landscape analysis',
    to: createRoutePath<ReportParams>(
      { reportType: ReportTypes.RESEARCHLANDSCAPE },
      ROUTEMAP.AUTH_REPORTS_AND_ANALYTICS_ROUTE,
    ),
  },
  {
    id: 'research-investment',
    label: 'Research Investment',
    description: 'Reports on Research Investment',
    to: createRoutePath<ReportParams>(
      { reportType: ReportTypes.RESEARCHINVESTMENT },
      ROUTEMAP.AUTH_REPORTS_AND_ANALYTICS_ROUTE,
    ),
  },
  {
    id: 'irc-performance',
    label: 'IRC Performance',
    description: 'Institutional Review Committee performance metrics',
    to: createRoutePath<ReportParams>(
      { reportType: ReportTypes.IRCPERFORMANCE },
      ROUTEMAP.AUTH_REPORTS_AND_ANALYTICS_ROUTE,
    ),
  },
  {
    id: 'operational-compliance',
    label: 'Operational & Compliance',
    description: 'Track proposals, amendments, adverse events, and compliance',
    to: createRoutePath<ReportParams>(
      { reportType: ReportTypes.OPERATIONAL },
      ROUTEMAP.AUTH_REPORTS_AND_ANALYTICS_ROUTE,
    ),
  },
  {
    id: 'researcher-demographics',
    label: 'Researcher Demographics',
    description: 'Analysis of researcher population and demographics',
    to: createRoutePath<ReportParams>(
      { reportType: ReportTypes.RESEARCHERDEMOGRAPHICS },
      ROUTEMAP.AUTH_REPORTS_AND_ANALYTICS_ROUTE,
    ),
  },
  {
    id: 'geographic-distribution',
    label: 'Geographic Distribution',
    description: "Research activity distribution across Nepal's provinces",
    to: createRoutePath<ReportParams>(
      { reportType: ReportTypes.GEOGRAPHICDISTRIBUTION },
      ROUTEMAP.AUTH_REPORTS_AND_ANALYTICS_ROUTE,
    ),
  },
];
