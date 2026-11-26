import { IListReponse } from '@/interface/api.interface';
import {
  IOverallComment,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import { useParams } from 'react-router-dom';

export function overallCommentQueryOptions(
  createrId: ID,
  protocolId: ID,
  status: string,
  options?: Partial<UseQueryOptions<IListReponse<IOverallComment>>>,
  filters?: string,
) {
  const newFilters = `?protocol=${protocolId}&created_by=${createrId}&status=${status} ${filters ? `&${filters}` : ''}`;

  return queryOptions({
    queryKey: ['/protocols/overall-comments/', newFilters],
    queryFn: () =>
      cax()
        .get(`/protocols/overall-comments/${newFilters}`)
        .then((res: AxiosResponse<IListReponse<IOverallComment>>) => res.data)
        .catch((err: AxiosError<IListReponse<IOverallComment>>) => {
          throw err.response?.data as IListReponse<IOverallComment>;
        }),
    ...options,
  });
}

export default function useOverallComment(
  createrId: ID,
  options?: {
    protocolId?: ID;
    filters?: string;
    queryOptions?: Partial<UseQueryOptions<IListReponse<IOverallComment>>>;
  },
): [IOverallComment[], UseQueryResult<IListReponse<IOverallComment>>] {
  const { id } = useParams<ProtocolReviewParams>();
  const protocolId = options?.protocolId || (id as ID);
  const [protocol] = useProtocolReview({ protocolId });
  const status = protocol?.summary?.status;
  const enabled = !!protocolId && !!createrId && !!status;

  const queryResult = useQuery(
    overallCommentQueryOptions(
      createrId,
      protocolId,
      status,
      {
        ...options?.queryOptions,
        enabled: options?.queryOptions?.enabled ?? enabled,
      },
      options?.filters,
    ),
  );
  const overallComments = queryResult?.data?.data?.results || [];

  return [overallComments, queryResult];
}
