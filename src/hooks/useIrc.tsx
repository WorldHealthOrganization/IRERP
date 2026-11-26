import { IResponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import cax from '@libs/cax';
import { queryOptions, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

export function ircQueryOption(
  id?: ID,
  options?: Partial<UseQueryOptions<IResponse<IRC>>>,
) {
  return queryOptions({
    queryKey: [`/irc/${id}`, null],
    queryFn: () =>
      cax()
        .get(`/irc/${id}/`)
        .then((res: AxiosResponse<IResponse<IRC>>) => res.data)
        .catch((err: AxiosError<IResponse<IRC>>) => {
          throw err.response?.data as IResponse<IRC>;
        }),
    retry: false,
    enabled: !!id,
    refetchOnWindowFocus: false,
    ...options,
  });
}

export default function useIrc(options?: {
  ircId: ID;
  options?: Partial<UseQueryOptions<IResponse<IRC>>>;
}) {
  return useQuery(
    ircQueryOption(options?.ircId, {
      ...options?.options,
      enabled: !!options?.ircId && (options?.options?.enabled ?? true),
    }),
  );
}
