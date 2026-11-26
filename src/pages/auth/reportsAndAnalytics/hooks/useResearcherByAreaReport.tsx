import { IListReponse, IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';

export interface ResearcherByAreaBarCell {
  name: string;
  value: number;
}

type ResearcherByAreaApiItem = Partial<{
  name: string;
  value: number;
  percentage: number;
}>;

interface ResearcherByAreaReport {
  data: ResearcherByAreaBarCell[];
}

export interface ResearcherByAreaReportOptions extends Partial<
  UseQueryOptions<
    IResponse<ResearcherByAreaReport>,
    IResponse<ResearcherByAreaReport>
  >
> {
  query?: string;
}

export const researcherByAreaReportOptions = (
  options?: ResearcherByAreaReportOptions,
) =>
  queryOptions({
    ...options,
    queryKey: ['researcher-by-area-chart-data', options?.query],
    queryFn: async (): Promise<IResponse<ResearcherByAreaReport>> => {
      const response = await cax().get(
        `/reports/researcher-by-area/${options?.query ? options.query : ''}`,
      );

      const paged = response.data
        ?.data as unknown as IListReponse<ResearcherByAreaApiItem>['data'];
      const results = paged?.results ?? [];

      const data: ResearcherByAreaBarCell[] = results.map((item) => ({
        name: item?.name ?? '',
        value: Number(item?.value ?? 0),
      }));

      return { ...response.data, data: { data } };
    },
  });

export default function useResearcherByAreaReport(
  options?: ResearcherByAreaReportOptions,
) {
  return useQuery(researcherByAreaReportOptions(options));
}
