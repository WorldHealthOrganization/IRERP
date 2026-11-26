import { IListReponse, IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';

export type ResearchCollabReportItem = { name: string; value: number };

export type ResearchCollabOptions = Partial<
  UseQueryOptions<
    IListReponse<ResearchCollabReportItem>,
    IListReponse<ResearchCollabReportItem>
  >
> & { query?: string };

export const researchCollabOptions = (options?: ResearchCollabOptions) =>
  queryOptions({
    queryKey: ['research-collab-report'],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/collaboration-type/${options?.query ? options.query : ''}`,
      );
      return response.data;
    },
    ...options,
  });

export default function useResearchCollabReport(
  options?: ResearchCollabOptions,
) {
  return useQuery(researchCollabOptions(options));
}

export type InvestmentStatsData = {
  topFundedDomain: {
    name: string;
    value: number;
    percentage: number;
  };
  fastestGrowing: {
    name: string;
    growth: number;
  };
  averagePerStudy: {
    value: number;
  };
};

export type InvestmentStatsOptions = Partial<
  UseQueryOptions<
    IResponse<{ data: InvestmentStatsData }>,
    IResponse<{ data: InvestmentStatsData }>
  >
> & { query?: string };
