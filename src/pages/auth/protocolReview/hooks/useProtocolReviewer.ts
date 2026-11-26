import { IListReponse } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { useParams } from 'react-router-dom';

export function protocolReviewerQueryOptions(
  id: ID,
  options?: Partial<UseQueryOptions<IListReponse<IProtocolReviewer>>>,
  filters?: string,
) {
  return queryOptions({
    queryKey: [`/protocols/reviewers/`, id, filters],
    queryFn: () =>
      cax()
        .get(`/protocols/reviewers/?protocol=${id}&${filters ? filters : ''}`)
        .then((res: AxiosResponse<IListReponse<IProtocolReviewer>>) => res.data)
        .catch((err: AxiosError<IListReponse<IProtocolReviewer>>) => {
          throw err.response?.data as IListReponse<IProtocolReviewer>;
        }),
    ...options,
  });
}

export default function useProtocolReviewer(options?: {
  protocolId?: ID;
  filters?: string;
  queryOptions?: Partial<UseQueryOptions<IListReponse<IProtocolReviewer>>>;
}): [IProtocolReviewer[], UseQueryResult<IListReponse<IProtocolReviewer>>] {
  const { id } = useParams<ProtocolReviewParams>();

  const queryResult = useQuery(
    protocolReviewerQueryOptions(
      options?.protocolId || (id as ID),
      {
        ...options?.queryOptions,
        enabled:
          options?.queryOptions?.enabled ??
          (!!options?.protocolId || !!(id as ID)),
      },
      options?.filters,
    ),
  );
  const protocolReviewers = queryResult?.data?.data?.results || [];

  return [protocolReviewers, queryResult];
}
