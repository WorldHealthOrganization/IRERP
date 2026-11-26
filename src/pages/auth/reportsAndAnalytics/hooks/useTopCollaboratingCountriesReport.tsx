import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';

export type TopCollaboratingCountriesReportItem = {
  name: string;
  value: number;
  percentage: number;
};

export type TopCollaboratingCountriesOptions = Partial<
  UseQueryOptions<
    IResponse<TopCollaboratingCountriesReportItem[]>,
    IResponse<TopCollaboratingCountriesReportItem[]>
  >
> & { query?: string };

export const topCollaboratingCountriesOptions = (
  options?: TopCollaboratingCountriesOptions,
) =>
  queryOptions({
    queryKey: ['top-collaborating-countries-report', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/top-collaborating-countries/${
          options?.query ? options.query : ''
        }`,
      );
      return response.data;
    },
    ...options,
  });

export default function useTopCollaboratingCountriesReport(
  options?: TopCollaboratingCountriesOptions,
) {
  return useQuery(topCollaboratingCountriesOptions(options));
}
