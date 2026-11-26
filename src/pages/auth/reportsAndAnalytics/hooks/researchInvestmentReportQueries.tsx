import { IListReponse, IResponse } from '@/interface/api.interface';
import { DropdownType } from '@/interface/dropdown.interface';
import useDropdownOptions from '@hooks/useDropdownOptions';
import cax from '@libs/cax';
import { PieChartCell } from '@mantine/charts';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { generateDistinctColors } from '@utils/colors.utils';
import { useState } from 'react';

/**
 *
 * Investment Summary
 *
 */

interface InvestmentSummary {
  total_investment: number;
  national_funding: number;
  international_funding: number;
  self_funded: number;
  yoy_growth: number;
  top_funded_research_domain: string;
}

interface InvestmentSummaryOptions extends Partial<
  UseQueryOptions<IResponse<InvestmentSummary>, IResponse<InvestmentSummary>>
> {
  query?: string;
}

export const investmentSummaryOptions = (
  options?: InvestmentSummaryOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['InvestmentSummary', options?.query],
    queryFn: async (): Promise<IResponse<InvestmentSummary>> => {
      const response = await cax().get(
        `/reports/investment-stats/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });
};

export const useInvestmentSummary = (options?: InvestmentSummaryOptions) => {
  return useQuery(investmentSummaryOptions(options));
};

/**
 *
 * Research Domain Investment
 */

interface ResearchDomainInvestment {
  research_domain__value: string;
  total_investment: number;
}

type ResearchDomainInvestmentOptions = Partial<
  UseQueryOptions<
    IListReponse<ResearchDomainInvestment>,
    IListReponse<ResearchDomainInvestment>
  >
> & {
  query?: string;
};

export const researchDomainInvestmentReportOptions = (
  options?: ResearchDomainInvestmentOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['researchDomainInvestment', options?.query],
    queryFn: async (): Promise<IListReponse<ResearchDomainInvestment>> => {
      const response = await cax().get(
        `/reports/research-domain-investment/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });
};

export function useResearchDomainInvestmentReport(
  options?: ResearchDomainInvestmentOptions,
) {
  return useQuery(researchDomainInvestmentReportOptions(options));
}

/**
 *
 * Funding Source Distribution
 *
 */

interface InvestmentByFundingSourceOptions {
  query?: string;
}

export function useResearchInvestmentByFundingSourceReport(
  options?: InvestmentByFundingSourceOptions,
) {
  const queryResults = useQuery(investmentSummaryOptions(options));
  const summary = queryResults.data?.data;
  const colors = generateDistinctColors(3);
  const data: PieChartCell[] = [
    {
      name: 'National',
      value: summary?.national_funding || 0,
      color: colors[0],
    },
    {
      name: 'International',
      value: summary?.international_funding || 0,
      color: colors[1],
    },
    {
      name: 'Self Funded',
      value: summary?.self_funded || 0,
      color: colors[2],
    },
  ];
  return [data, queryResults] as [PieChartCell[], UseQueryResult];
}

/**
 *
 * Investment Trend By Funding Source
 *
 */

export type InvestmentTrendsByFundingSourceItem = {
  year: string;
  total: number;
  national: number;
  international: number;
};

export type InvestmentTrendsOptions = Partial<
  UseQueryOptions<
    IListReponse<InvestmentTrendsByFundingSourceItem>,
    IListReponse<InvestmentTrendsByFundingSourceItem>
  >
> & { query?: string };

export const investmentTrendsOptions = (options?: InvestmentTrendsOptions) =>
  queryOptions({
    ...options,
    queryKey: ['investmentTrendsByFundingSource'],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/investment-trends-by-funding-source${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useInvestmentTrendsReport(options?: InvestmentTrendsOptions) {
  return useQuery(investmentTrendsOptions(options));
}

/**
 *
 * Investment Trend By Study Type
 *
 */

export type InvestmentByStudyTypeItem = {
  year: string;
  observational: number;
  interventional: number;
};

export type InvestmentByStudyTypeOptions = Partial<
  UseQueryOptions<
    IListReponse<InvestmentByStudyTypeItem>,
    IListReponse<InvestmentByStudyTypeItem>
  >
> & { query?: string };

export const investmentByStudyTypeOptions = (
  options?: InvestmentByStudyTypeOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['investmentTrendByStudyType', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/investment-trends-by-study-type${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useInvestmentByStudyTypeReport(
  options?: InvestmentByStudyTypeOptions,
) {
  return useQuery(investmentByStudyTypeOptions(options));
}

/**
 *
 * Investment Trend By Research Domain
 *
 */

export type ResearchDomainInvestmentTrendItem = {
  year: string;
  [domain: string]: string | number;
};

export type ResearchDomainInvestmentTrendsOptions = Partial<
  UseQueryOptions<
    IListReponse<ResearchDomainInvestmentTrendItem>,
    IListReponse<ResearchDomainInvestmentTrendItem>
  >
> & { query?: string };

export const researchDomainInvestmentTrendsOptions = (
  options?: ResearchDomainInvestmentTrendsOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['researchDomainInvestmentTrends', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/research-domain-investment-trends${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useResearchDomainInvestmentTrendsReport(
  options?: ResearchDomainInvestmentTrendsOptions,
) {
  const [domainOptions] = useDropdownOptions({
    type: DropdownType.RESEARCH_DOMAIN,
  });

  const colors = generateDistinctColors(domainOptions?.length);
  const domainSeries = domainOptions?.map((opt, i) => ({
    name: opt.label,
    color: colors[i],
  }));

  const queryResults = useQuery(researchDomainInvestmentTrendsOptions(options));

  return [domainSeries, queryResults] as const;
}

/**
 *
 * Investment Trend By Research Area
 *
 */

export type ResearchAreaInvestmentTrendItem = {
  year: string;
  [area: string]: string | number;
};

export type ResearchAreaInvestmentTrendsOptions = Partial<
  UseQueryOptions<
    IListReponse<ResearchAreaInvestmentTrendItem>,
    IListReponse<ResearchAreaInvestmentTrendItem>
  >
> & { query?: string };

export const researchAreaInvestmentTrendsOptions = (
  options?: ResearchAreaInvestmentTrendsOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['researchAreaInvestmentTrends', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/research-area-investment-trends/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useResearchAreaInvestmentTrendsReport(
  options?: ResearchAreaInvestmentTrendsOptions,
) {
  const [areaOptions] = useDropdownOptions({
    type: DropdownType.RESEARCH_AREA,
  });

  const colors = generateDistinctColors(areaOptions?.length);
  const areaSeries = areaOptions?.map((opt, i) => ({
    name: opt.label,
    color: colors[i],
  }));

  const [selectedFilters, setSelectedFilters] = useState<string[]>(
    areaOptions?.slice(0, 5).map((opt) => opt.label) || [],
  );

  const filterOptions =
    areaOptions?.map((opt) => ({
      value: opt.label,
      label: opt.label,
    })) || [];

  const filteredSeries =
    areaSeries?.filter((s) => selectedFilters.includes(s.name)) || [];

  const queryResults = useQuery(researchAreaInvestmentTrendsOptions(options));

  return {
    series: filteredSeries,
    data: queryResults,
    filterOptions,
    onFilterChange: setSelectedFilters,
    selectedFilters,
  };
}

/**
 *
 * Top Funders
 *
 */

export interface FunderItem {
  name: string;
  share: number;
  count: number;
  percentage: number;
}

export interface TopFundersReport {
  domestic: FunderItem[];
  international: FunderItem[];
}

export type TopFundersOptions = Partial<
  UseQueryOptions<IResponse<TopFundersReport>, IResponse<TopFundersReport>>
> & { query?: string };

export const topFundersOptions = (options?: TopFundersOptions) =>
  queryOptions({
    ...options,
    queryKey: ['topFunders', options?.query],
    queryFn: async (): Promise<IResponse<TopFundersReport>> => {
      const response = await cax().get(
        `/reports/top-funders/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useTopFundersReport(options?: TopFundersOptions) {
  return useQuery(topFundersOptions(options));
}
