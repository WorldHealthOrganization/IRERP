import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { DonutChartCell } from '@mantine/charts';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { generateDistinctColors } from '@utils/colors.utils';

interface ResearchInvestmentByTypeReport {
  data: DonutChartCell[];
}

interface ResearchInvestmentByTypeReportOptions extends Partial<
  UseQueryOptions<
    IResponse<ResearchInvestmentByTypeReport>,
    IResponse<ResearchInvestmentByTypeReport>
  >
> {
  query?: string;
}

export const researchInvestmentByTypeReportOptions = (
  options?: ResearchInvestmentByTypeReportOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['research-investment-by-type-chart-data', options?.query],
    queryFn: async (): Promise<IResponse<ResearchInvestmentByTypeReport>> => {
      const response = await cax().get(
        `/reports/research-type${options?.query ? options.query : ''}`,
      );
      let data = [...response.data.data];
      const colors = generateDistinctColors(data.length);
      data = data.map((item, _i) => ({
        name: item.name,
        value: item.value * 100000,
        color: colors[_i],
      })) as DonutChartCell[];
      return { ...response.data, data: { data } };
    },
  });
};

export default function useResearchInvestmentByTypeReport(
  options?: ResearchInvestmentByTypeReportOptions,
) {
  return useQuery(researchInvestmentByTypeReportOptions(options));
}
