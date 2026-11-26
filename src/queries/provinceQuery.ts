import { IResponse } from '@/interface/api.interface';
import { State } from '@/validations/address.validation';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { useMemo } from 'react';

export interface IProvinceOption {
  value: string;
  label: string;
}

export const statesQueryOptions = (
  options?: Partial<
    UseQueryOptions<IResponse<State[]>, IResponse<State[]>, IResponse<State[]>>
  >,
) =>
  queryOptions({
    ...options,
    queryKey: ['states', 'system-country'],
    queryFn: () =>
      cax()
        .get('/states/system-country/?limit=all')
        .then((res: AxiosResponse<IResponse<State[]>>) => res.data)
        .catch((err: AxiosError<IResponse<State[]>>) => {
          throw err.response?.data;
        }),
    staleTime: Infinity,
  });

export const useStatesQuery = (
  options?: Partial<
    UseQueryOptions<IResponse<State[]>, IResponse<State[]>, IResponse<State[]>>
  >,
): UseQueryResult<IResponse<State[]>, IResponse<State[]>> => {
  return useQuery(statesQueryOptions(options));
};

const NATIONWIDE_PROVINCE_OPTION: IProvinceOption = {
  value: 'nationwide',
  label: 'Nationwide',
};

export function useProvinceOptions() {
  const { data } = useStatesQuery();
  return useMemo(() => {
    const stateOptions =
      data?.data
        ?.filter((p) => p?.id && p?.name)
        .map((p) => ({
          value: String(p.id),
          label: p.name,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)) || [];

    return [NATIONWIDE_PROVINCE_OPTION, ...stateOptions];
  }, [data]);
}
