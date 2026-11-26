import { ReportTypes } from '../../reports.interface';

export const allowedFilters: Record<ReportTypes, string[]> = {
  allProtocols: [
    'query',
    'from_date',
    'to_date',
    'status',
    'assigned_irc',
    'site_ircs',
    'study_type',
    'research_domain',
    'research_area',
    'review_type',
    'request_type',
    'sponsors',
    'payment_status',
    'date_type',
  ],
  researchLandscape: [
    'from_date',
    'to_date',
    'research_area',
    'research_domain',
    'year',
  ],
  researchInvestment: ['research_domain', 'year'],
  ircPerformance: ['irc_name', 'year'],
  operationalCompliance: ['irc_name', 'year'],
  researcherDemographics: [
    'offset',
    'limit',
    'query',
    'from_date',
    'to_date',
    'status',
    'assigned_irc',
    'site_ircs',
    'study_type',
    'research_domain',
    'research_area',
    'review_type',
    'request_type',
    'sponsors',
    'payment_status',
    'date_type',
  ],
  geographicDistribution: ['year'],
};

export function checkFilter(
  reportType: ReportTypes | undefined,
  filterKey: string,
): boolean {
  if (!reportType) return false;
  const filters = allowedFilters[reportType];

  const exclusion = `!${filterKey}`;
  if (filters.includes(exclusion)) return false;

  if (filters[0] === '*') return true;

  return filters.includes(filterKey);
}
