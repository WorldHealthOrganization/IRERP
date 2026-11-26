import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';

export type HealthConditionStudiedReportItem = {
  name: string;
  value: number;
};

export type HealthConditionStudiedReport = {
  data: HealthConditionStudiedReportItem[];
};

export type HealthConditionStudiedOptions = Partial<
  UseQueryOptions<
    IResponse<HealthConditionStudiedReport>,
    IResponse<HealthConditionStudiedReport>
  >
> & { query?: string };

export const healthConditionStudiedOptions = (
  options?: HealthConditionStudiedOptions,
) =>
  queryOptions({
    queryKey: ['health-cond-studied-report', options?.query],
    queryFn: async () => {
      const response = await cax().get(
        `/reports/health-conditions/${options?.query ? options.query : ''}`,
      );
      let data = [...response.data.data];
      data = data.map((item, _i) => ({
        name: item.health_conditions__value,
        value: item.count,
      })) as HealthConditionStudiedReportItem[];
      return { ...response.data, data: { data } };
    },
    ...options,
  });

export default function useHealthCondnStudiedReport(
  options?: HealthConditionStudiedOptions,
) {
  return useQuery(healthConditionStudiedOptions(options));
}
