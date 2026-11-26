import { IListReponse } from '@/interface/api.interface';
import {
  ILatestOverallComment,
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

export function latestOverallCommentsQueryOptions(
  protocolId: ID,
  options?: Partial<UseQueryOptions<IListReponse<ILatestOverallComment>>>,
) {
  return queryOptions({
    queryKey: ['/protocols/overall-comments/latest-per-reviewer/', protocolId],
    queryFn: () =>
      cax()
        .get(
          `/protocols/overall-comments/latest-per-reviewer/?protocol=${protocolId}`,
        )
        .then(
          (res: AxiosResponse<IListReponse<ILatestOverallComment>>) => res.data,
        )
        .catch((err: AxiosError<IListReponse<ILatestOverallComment>>) => {
          throw err.response?.data as IListReponse<ILatestOverallComment>;
        }),
    ...options,
  });
}

export default function useLatestOverallComments(options?: {
  protocolId?: ID;
  queryOptions?: Partial<UseQueryOptions<IListReponse<ILatestOverallComment>>>;
}): [
  ILatestOverallComment[],
  UseQueryResult<IListReponse<ILatestOverallComment>>,
] {
  const { id } = useParams<ProtocolReviewParams>();
  const protocolId = options?.protocolId || (id as ID);
  const [protocol] = useProtocolReview({ protocolId });

  const queryResult = useQuery(
    latestOverallCommentsQueryOptions(protocolId, {
      ...options?.queryOptions,
      enabled:
        options?.queryOptions?.enabled ??
        (!!protocolId && !!protocol?.permissions?.can_read_comment),
    }),
  );
  const overallComments = queryResult?.data?.data?.results || [];

  return [overallComments, queryResult];
}
