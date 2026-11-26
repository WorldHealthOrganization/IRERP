import { IListReponse, IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { generateDistinctColors } from '@utils/colors.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

/**
 *
 * Operational Stats
 *
 */
export type OperationalStatsData = {
  new_proposals: number;
  resubmissions: number;
  amendments: number;
  sae_reported: number;
  monitoring_visits: number;
  deviation_reports: number;
  samples_shipped: number;
};

export type OperationalStatsOptions = Partial<
  UseQueryOptions<
    IResponse<OperationalStatsData>,
    IResponse<OperationalStatsData>
  >
> & { query?: string };

export const operationalStatsOptions = (options?: OperationalStatsOptions) =>
  queryOptions({
    ...options,
    queryKey: ['operationalStats', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/operational-stats/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useOperationalStatsReport(options?: OperationalStatsOptions) {
  return useQuery(operationalStatsOptions(options));
}

// --- Operational Metrics Chart ---
export type OperationalMetricItem = {
  name: string;
  value: number;
  color: string;
};

/**
 *
 * Operational Metrics
 *
 */
export function useOperationalMetricsReport(options?: OperationalStatsOptions) {
  const queryResults = useQuery(operationalStatsOptions(options));
  const stats = queryResults?.data?.data || {};
  const itemsLength = Object.keys(stats).length;
  const colors = generateDistinctColors(itemsLength);
  const data = Object.entries(stats).map(([key, value]) => ({
    name: normalizeSnakeCase(key),
    value,
    color: colors.shift() || '#000000',
  }));
  return [data, queryResults] as [OperationalMetricItem[], UseQueryResult];
}

// --- Monthly Trends Chart ---
export type MonthlyTrendItem = {
  year: string;
  proposals: number;
  amendments: number;
  sae: number;
};

export type MonthlyTrendsOptions = Partial<
  UseQueryOptions<
    IListReponse<MonthlyTrendItem>,
    IListReponse<MonthlyTrendItem>
  >
> & { query?: string };

export const monthlyTrendsOptions = (options?: MonthlyTrendsOptions) =>
  queryOptions({
    ...options,
    queryKey: ['operationalTrends', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/operational-trends${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useMonthlyTrendsReport(options?: MonthlyTrendsOptions) {
  return useQuery(monthlyTrendsOptions(options));
}

/**
 *
 * Compliance Summary
 *
 */

export type ComplianceSummaryData = {
  on_time_reports: number;
  deviation_rate: number;
  sae_response_time: number;
  amendment_processing: number;
};

export type ComplianceSummaryOptions = Partial<
  UseQueryOptions<
    IResponse<ComplianceSummaryData>,
    IResponse<ComplianceSummaryData>
  >
> & { query?: string };

export const complianceSummaryOptions = (options?: ComplianceSummaryOptions) =>
  queryOptions({
    ...options,
    queryKey: ['complianceSummary', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/compliance-summary/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useComplianceSummaryReport(options?: ComplianceSummaryOptions) {
  return useQuery(complianceSummaryOptions(options));
}
