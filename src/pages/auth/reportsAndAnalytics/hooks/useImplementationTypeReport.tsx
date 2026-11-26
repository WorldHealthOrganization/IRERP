import { IListReponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { DonutChartCell } from '@mantine/charts';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { generateDistinctColors } from '@utils/colors.utils';

interface ImplementationTypeReport {
  name: string;
  value: string | number;
}

interface ImplementationTypeReportOptions extends Partial<
  UseQueryOptions<
    IListReponse<ImplementationTypeReport>,
    IListReponse<ImplementationTypeReport>
  >
> {
  query?: string;
}

export const implementationTypeReportOptions = (
  options?: ImplementationTypeReportOptions,
) => {
  return queryOptions({
    ...options,
    queryKey: ['implementation-type-chart-data', options?.query],
    queryFn: async (): Promise<IListReponse<ImplementationTypeReport>> => {
      return await cax()
        .get(
          `/reports/implementation-type${options?.query ? options.query : ''}`,
        )
        .then((res) => res.data);
    },
  });
};

export default function useImplementationTypeReport(
  options?: ImplementationTypeReportOptions,
): [
  DonutChartCell[],
  UseQueryResult<
    IListReponse<ImplementationTypeReport>,
    IListReponse<ImplementationTypeReport>
  >,
] {
  const queryRes = useQuery(implementationTypeReportOptions(options));
  const data = queryRes.data?.data?.results || [];
  const colors = generateDistinctColors(data.length);
  const coloredData = data.map((item, _i) => ({
    name: item.name,
    value: item.value,
    color: colors[_i],
  })) as DonutChartCell[];

  return [coloredData, queryRes];
}
