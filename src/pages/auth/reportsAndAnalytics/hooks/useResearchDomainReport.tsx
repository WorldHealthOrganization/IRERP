import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { PieChartCell } from '@mantine/charts';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { generateDistinctColors } from '@utils/colors.utils';

interface ResearchDomainReport {
  data: PieChartCell[];
}

interface ResearchDomainReportOptions extends Partial<
  UseQueryOptions<
    IResponse<ResearchDomainReport>,
    IResponse<ResearchDomainReport>
  >
> {
  query?: string;
}

export const researchDomainReportOptions = (
  options?: ResearchDomainReportOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['research-domain-chart-data', options?.query],
    queryFn: async (): Promise<IResponse<ResearchDomainReport>> => {
      const response = await cax().get(
        `/reports/research-domain/${options?.query ? options.query : ''}`,
      );
      let data = [...response.data.data];
      const colors = generateDistinctColors(data.length);
      data = data.map((item, _i) => ({
        name: item.research_domain__value,
        value: item.count,
        color: colors[_i],
      })) as PieChartCell[];
      return { ...response.data, data: { data } };
    },
  });
};

export default function useResearchDomainReport(
  options?: ResearchDomainReportOptions,
) {
  return useQuery(researchDomainReportOptions(options));
}
