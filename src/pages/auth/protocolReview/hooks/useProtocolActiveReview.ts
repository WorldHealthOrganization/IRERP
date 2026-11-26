import { IResponse } from '@/interface/api.interface';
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

export function protocolActiveReviewQueryOptions(
  id: ID,
  options?: Partial<UseQueryOptions<IResponse<IProtocolReviewer>>>,
) {
  return queryOptions({
    queryKey: [`/protocols/reviewers/active-review/`, id],
    queryFn: () =>
      cax()
        .get(`/protocols/reviewers/active-review/?protocol=${id}`)
        .then((res: AxiosResponse<IResponse<IProtocolReviewer>>) => res.data)
        .catch((err: AxiosError<IResponse<IProtocolReviewer>>) => {
          throw err.response?.data as IResponse<IProtocolReviewer>;
        }),
    enabled: !!id,
    ...options,
  });
}

export default function useProtocolActiveReview(options?: {
  protocolId?: ID;
  queryOptions?: Partial<UseQueryOptions<IResponse<IProtocolReviewer>>>;
}): [IProtocolReviewer, UseQueryResult<IResponse<IProtocolReviewer>>] {
  const { id } = useParams<ProtocolReviewParams>();

  const queryResult = useQuery(
    protocolActiveReviewQueryOptions(options?.protocolId || (id as ID), {
      ...options?.queryOptions,
    }),
  );
  const activeReview = queryResult?.data?.data as IProtocolReviewer;

  return [activeReview, queryResult];
}
