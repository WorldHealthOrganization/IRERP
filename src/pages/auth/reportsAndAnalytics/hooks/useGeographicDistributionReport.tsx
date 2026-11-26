import { PROTOCOL_STATUS } from '@/constants/protocols';
import { IListReponse, IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { generateDistinctColors } from '@utils/colors.utils';

/**
 *
 * Geographic Distribution Stats
 *
 */
export type GeographicDistributionData = {
  nationwide_research: number;
  highest_research_province: number;
  lowest_research_province: number;
  active_provinces: number;
};

export type GeographicDistributionOptions = Partial<
  UseQueryOptions<
    IResponse<GeographicDistributionData>,
    IResponse<GeographicDistributionData>
  >
> & { query?: string };

export const geographicDistributionOptions = (
  options?: GeographicDistributionOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['geographicDistribution', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/geo-summary${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useGeographicDistributionReport(
  options?: GeographicDistributionOptions,
) {
  return useQuery(geographicDistributionOptions(options));
}

/**
 *
 * Research Distribution by Province
 */

export type ResearchDistributionItem = {
  name: string;
  value: number;
  color: string;
};

export type ResearchDistributionOptions = Partial<
  UseQueryOptions<
    IListReponse<ResearchDistributionItem>,
    IListReponse<ResearchDistributionItem>
  >
> & { query?: string };

export const researchDistributionOptions = (
  options?: ResearchDistributionOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['ResearchDistribution', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/geo-distribution/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useResearchDistributionReport(
  options?: ResearchDistributionOptions,
) {
  const queryResults = useQuery(researchDistributionOptions(options));
  const rawData = queryResults?.data?.data?.results || [];

  const data = rawData
    .map((item) => ({
      ...item,
      name: item.name || '',
    }))
    .sort((a, b) => b.value - a.value);

  return [data, queryResults] as [ResearchDistributionItem[], UseQueryResult];
}

/**
 *
 * Protocol Status Across Provinces
 */
const _protocolStatusForChart = [
  PROTOCOL_STATUS.UNDER_REVIEW,
  PROTOCOL_STATUS.APPROVED,
  PROTOCOL_STATUS.REJECTED,
  PROTOCOL_STATUS.COMPLETED,
];

export type ProtocolStatusAcrossProvincesItem = {
  province: string;
  statuses: {
    name: string;
    value: number;
  }[];
};

export type ProtocolStatusAcrossProvincesOptions = Partial<
  UseQueryOptions<
    IListReponse<ProtocolStatusAcrossProvincesItem>,
    IListReponse<ProtocolStatusAcrossProvincesItem>
  >
> & { query?: string };

export const protocolStatusAcrossProvincesOptions = (
  options?: ProtocolStatusAcrossProvincesOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['ProtocolStatusAcrossProvinces', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/geo-status/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useProtocolStatusAcrossProvincesReport(
  options?: ProtocolStatusAcrossProvincesOptions,
) {
  const queryResults = useQuery(protocolStatusAcrossProvincesOptions(options));
  const _data = queryResults?.data?.data?.results || [];

  const maxStatusesItem = _data.reduce(
    (prev, current) =>
      (prev?.statuses?.length || 0) > (current?.statuses?.length || 0)
        ? prev
        : current,
    _data[0],
  );

  const colors = generateDistinctColors(
    maxStatusesItem?.statuses?.length || 10,
  );

  const data = _data.map((item) => {
    return {
      province: item.province,
      ...item.statuses.reduce(
        (acc, status) => {
          acc[status.name] = status.value;
          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  });

  const series = maxStatusesItem?.statuses?.map((status, i) => {
    return {
      name: status.name,
      label: status.name,
      color: colors[i],
    };
  });

  return [data, series, queryResults] as [
    ProtocolStatusAcrossProvincesItem[],
    typeof series,
    UseQueryResult,
  ];
}

/**
 *
 * Clinical Trials by Province
 */

export type ClinicalTrialsItem = {
  name: string;
  value: number;
  color: string;
};

export type ClinicalTrialsOptions = Partial<
  UseQueryOptions<
    IListReponse<ClinicalTrialsItem>,
    IListReponse<ClinicalTrialsItem>
  >
> & { query?: string };

export const clinicalTrialsOptions = (options?: ClinicalTrialsOptions) =>
  queryOptions({
    ...options,
    queryKey: ['ClinicalTrials', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/geo-clinical-trials/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useClinicalTrialsReport(options?: ClinicalTrialsOptions) {
  const queryResults = useQuery(clinicalTrialsOptions(options));
  const data = queryResults.data?.data?.results || [];

  return [data, queryResults] as [ClinicalTrialsItem[], UseQueryResult];
}

/**
 *
 * Research by Priority Area per Province
 */
export type ResearchByPriorityAreaPerProvinceItem = {
  province: string;
  domains: {
    name: string;
    value: number;
  }[];
};

export type ResearchByPriorityAreaPerProvinceOptions = Partial<
  UseQueryOptions<
    IListReponse<ResearchByPriorityAreaPerProvinceItem>,
    IListReponse<ResearchByPriorityAreaPerProvinceItem>
  >
> & { query?: string };

export const assessmentByPriorityAreaPerProvinceOptions = (
  options?: ResearchByPriorityAreaPerProvinceOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['ResearchByPriorityAreaPerProvince', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/geo-domain/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useResearchByPriorityAreaPerProvinceReport(
  options?: ResearchByPriorityAreaPerProvinceOptions,
) {
  const queryResults = useQuery(
    assessmentByPriorityAreaPerProvinceOptions(options),
  );
  const rawData = queryResults?.data?.data?.results || [];

  const maxDomainsItem = rawData.reduce(
    (prev, current) =>
      (prev?.domains?.length || 0) > (current?.domains?.length || 0)
        ? prev
        : current,
    rawData[0],
  );

  const colors = generateDistinctColors(maxDomainsItem?.domains?.length || 10);

  const data = rawData?.map((item) => {
    return {
      province: item.province,
      ...item.domains.reduce(
        (acc, domain) => {
          acc[domain.name] = domain.value;
          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  });

  const series = maxDomainsItem?.domains?.map((domain, i) => {
    return {
      name: domain.name,
      label: domain.name,
      color: colors[i],
    };
  });

  return [data, series, queryResults] as [
    ResearchByPriorityAreaPerProvinceItem[],
    typeof series,
    UseQueryResult,
  ];
}

/**
 *
 * Funding Source Distribution Across Provinces
 */
export type FundingSourceDistributionItem = {
  province: string;
  national: number;
  international: number;
};

export type FundingSourceDistributionOptions = Partial<
  UseQueryOptions<
    IListReponse<FundingSourceDistributionItem>,
    IListReponse<FundingSourceDistributionItem>
  >
> & { query?: string };

export const fundingSourceDistributionOptions = (
  options?: FundingSourceDistributionOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['FundingSourceDistribution', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/geo-funding/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
  });

export function useFundingSourceDistributionReport(
  options?: FundingSourceDistributionOptions,
) {
  const queryResults = useQuery(fundingSourceDistributionOptions(options));
  const rawData = queryResults.data?.data?.results || [];

  const data = rawData.map((item) => {
    const total = item.national + item.international;
    if (total === 0) return item;

    return {
      ...item,
      national: Number(((item.national / total) * 100).toFixed(2)),
      international: Number(((item.international / total) * 100).toFixed(2)),
    };
  });

  return [data, queryResults] as [
    FundingSourceDistributionItem[],
    UseQueryResult,
  ];
}
