import { IListReponse } from '@/interface/api.interface';
import { IProtocolComment } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

export function protocolCommentQueryOptions(
  id: ID,
  options?: Partial<UseQueryOptions<IListReponse<IProtocolComment>>>,
  filters?: string,
) {
  return queryOptions({
    queryKey: [`/protocols/comments/group-by-tab/`, id, filters],
    queryFn: () =>
      cax()
        .get(
          `/protocols/comments/group-by-tab/?protocol=${id}&${filters ? filters : ''}`,
        )
        .then((res: AxiosResponse<IListReponse<IProtocolComment>>) => res.data)
        .catch((err: AxiosError<IListReponse<IProtocolComment>>) => {
          throw err.response?.data as IListReponse<IProtocolComment>;
        }),
    enabled: !!id,
    ...options,
  });
}

export default function useProtocolComments(
  protocolId: ID,
  options?: {
    filters?: string;
    queryOptions?: Omit<
      Partial<UseQueryOptions<IListReponse<IProtocolComment>>>,
      'enabled'
    >;
  },
): [IProtocolComment[], UseQueryResult<IListReponse<IProtocolComment>>] {
  const [protocol] = useProtocolReview({
    protocolId,
  });

  const queryResult = useQuery(
    protocolCommentQueryOptions(
      protocolId,
      {
        ...options?.queryOptions,
        enabled: !!protocolId && !!protocol?.permissions?.can_read_comment,
      },
      options?.filters,
    ),
  );

  const comments = queryResult?.data?.data?.results || [];

  return [comments, queryResult];
}
