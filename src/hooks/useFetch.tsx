import { IResponse } from '@/interface/api.interface';
import cax from '@libs/cax';
import { useLocalStorage } from '@mantine/hooks';
import {
  MutationOptions,
  QueryOptions,
  useMutation,
  UseMutationOptions,
  UseMutationResult,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { useNavigate } from 'react-router-dom';

type TMethod = 'get' | 'post' | 'patch' | 'delete' | 'put';

export type FetchOptions<T extends TMethod, TD, TR> = T extends 'get'
  ? Omit<
      UseQueryOptions<IResponse<TR>, IResponse<TR>, Partial<TD>>,
      'queryKey' | 'queryFn'
    >
  : Omit<
      UseMutationOptions<IResponse<TR>, IResponse<TR>, Partial<TD>>,
      'mutationKey' | 'mutationFn'
    >;

export type FetchResult<T extends TMethod, TR> = T extends 'get'
  ? UseQueryResult<TR, TR>
  : UseMutationResult<IResponse<TR>, IResponse<TR>>;

export default function useFetch<T extends TMethod, TD, TR = TD>(
  Url: string,
  method: TMethod,
  options?: FetchOptions<T, TD, TR> & {
    noAuth?: boolean;
    enabled?: boolean;
    withId?: boolean;
  },
  searchParams?: string,
): FetchResult<T, TR> {
  const navigate = useNavigate();
  const [access] = useLocalStorage({
    key: __APP__.tokenKey,
    serialize: (value: string) => value,
  });
  const url = Url.includes('?') ? Url : Url.endsWith('/') ? Url : `${Url}/`;
  // `method` is fixed at each call site, so a component always calls the same
  // hook (useQuery for GET, useMutation otherwise) on every render.
  if (method === 'get') {
    // @ts-expect-error ts(2339)
    // eslint-disable-next-line react-hooks/rules-of-hooks -- method is fixed per call site (see above)
    return useQuery({
      queryKey: [url, searchParams],
      queryFn: (): Promise<TR> =>
        cax(access as string, { noAuth: options?.noAuth })
          .get(url + (searchParams ? `?${searchParams}` : ''))
          .then((res: AxiosResponse<TR>) => res.data)
          .catch((err: AxiosError<TR>) => {
            if (err?.response?.status?.toString() === '401') {
              navigate('/login');
            }
            throw err.response?.data as TR;
          }),
      ...(options as Omit<QueryOptions<TR>, 'queryKey' | 'queryFn'>),
      enabled: options?.enabled === false ? false : true,
    }) as FetchResult<'get', TR>;
  } else {
    const newUrl = (data: Partial<TD>) => {
      if (!options?.withId) {
        if ((method === 'delete' || method === 'patch') && 'id' in data) {
          return `${url}${data?.id as string}/`;
        }
      }
      return url;
    };
    // eslint-disable-next-line react-hooks/rules-of-hooks -- method is fixed per call site (see above)
    return useMutation<IResponse<TR>, IResponse<TR>, Partial<TD>>({
      mutationKey: [url],
      mutationFn: (data: Partial<TD>): Promise<IResponse<TR>> =>
        // prettier-ignore
        cax(access as string, { noAuth: options?.noAuth })[method](
            newUrl(data),
            data as TD & AxiosRequestConfig,

          )
          .then((res: AxiosResponse<IResponse<TR>>) => res.data)
          .catch((err: AxiosError<IResponse<TR>>) => {
            if (err?.response?.status?.toString() === '401') {
              navigate('/login');
            }
            throw err.response?.data as IResponse<TR>;
          }),
      ...(options as Omit<
        MutationOptions<IResponse<TR>, IResponse<TR>, Partial<TD>>,
        'mutationKey' | 'mutationFn'
      >),
    }) as FetchResult<T, TR>;
  }
}
