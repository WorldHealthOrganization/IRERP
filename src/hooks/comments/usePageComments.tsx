import type { IResponse } from '@/interface/api.interface';
import type { CommentsCount } from '@/interface/comment.interface';
import useProtocolReview from '@/queries/protocolQuery';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from '@tanstack/react-query';
import type { AxiosError, AxiosResponse } from 'axios';
import { useMemo } from 'react';

type QueryOption = Partial<
  UseQueryOptions<
    IResponse<CommentsCount>,
    IResponse<CommentsCount>,
    IResponse<CommentsCount>
  >
>;

type QueryResult = UseQueryResult<
  IResponse<CommentsCount>,
  IResponse<CommentsCount>
>;

export const commentsOnPageQueryOptions = (
  protocol: ID,
  page: string,
  options?: QueryOption | undefined,
) =>
  queryOptions({
    enabled: !!protocol,
    ...options,
    queryKey: ['page-comments', page, protocol],
    queryFn: () =>
      cax()
        .get(`protocols/comments/tab/?protocol=${protocol}&tab=${page}`)
        .then((res: AxiosResponse<IResponse<CommentsCount>>) => res.data)
        .catch((err: AxiosError<IResponse<CommentsCount>>) => {
          throw err.response?.data;
        }),
  });

export function usePageComments(
  protocol: ID,
  page: string,
  options?: QueryOption,
): [CommentsCount, QueryResult] {
  const [protocolData] = useProtocolReview({
    protocolId: protocol,
  });

  const commentsQuery = useQuery(
    commentsOnPageQueryOptions(protocol, page, {
      ...options,
      enabled: !!protocol && !!protocolData?.permissions?.can_read_comment,
    }),
  );
  const commentCounts = useMemo(
    () => commentsQuery?.data?.data || {},
    [commentsQuery?.data?.data],
  );
  return [commentCounts, commentsQuery];
}
