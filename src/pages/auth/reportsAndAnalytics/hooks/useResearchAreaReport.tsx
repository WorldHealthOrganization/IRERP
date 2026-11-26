import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';

export interface ResearchAreaBarCell {
  name: string;
  value: number;
}

interface ResearchAreaReport {
  data: ResearchAreaBarCell[];
}

interface ResearchAreaReportOptions extends Partial<
  UseQueryOptions<IResponse<ResearchAreaReport>, IResponse<ResearchAreaReport>>
> {
  query?: string;
}

export const researchAreaReportOptions = (
  options?: ResearchAreaReportOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['research-area-chart-data', options?.query],
    queryFn: async (): Promise<IResponse<ResearchAreaReport>> => {
      const response = await cax().get(
        `/reports/research-area/${options?.query ? options.query : ''}`,
      );
      let data = [...response.data.data];
      data = data.map((item, _i) => ({
        name: item.research_area__value,
        value: item.count,
      })) as ResearchAreaBarCell[];
      return { ...response.data, data: { data } };
    },
  });
};

export default function useResearchAreaReport(
  options?: ResearchAreaReportOptions,
) {
  return useQuery(researchAreaReportOptions(options));
}
