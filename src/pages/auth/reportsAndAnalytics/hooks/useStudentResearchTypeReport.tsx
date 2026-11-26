import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { DonutChartCell } from '@mantine/charts';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { generateDistinctColors } from '@utils/colors.utils';

interface StudentResearchTypeReport {
  data: DonutChartCell[];
}

interface StudentResearchTypeReportOptions extends Partial<
  UseQueryOptions<
    IResponse<StudentResearchTypeReport>,
    IResponse<StudentResearchTypeReport>
  >
> {
  query?: string;
}

export const studentResearchTypeReportOptions = (
  options?: StudentResearchTypeReportOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['research-type-chart-data', options?.query],
    queryFn: async (): Promise<IResponse<StudentResearchTypeReport>> => {
      const response = await cax().get(
        `/reports/student-type${options?.query ? options.query : ''}`,
      );
      let data = [...response.data.data];
      const colors = generateDistinctColors(data.length);
      data = data.map((item, _i) => ({
        name: item.name,
        value: item.value,
        color: colors[_i],
      })) as DonutChartCell[];
      return { ...response.data, data: { data } };
    },
  });
};

export default function useStudentResearchTypeReport(
  options?: StudentResearchTypeReportOptions,
) {
  return useQuery(studentResearchTypeReportOptions(options));
}
