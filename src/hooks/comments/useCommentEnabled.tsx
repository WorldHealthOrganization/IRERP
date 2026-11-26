import type { IResponse } from '@/interface/api.interface';
import { type CommentsEnabled } from '@/interface/comment.interface';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from '@tanstack/react-query';
import type { AxiosError, AxiosResponse } from 'axios';
import { useMemo } from 'react';

type QueryOption = UseQueryOptions<
  IResponse<CommentsEnabled>,
  IResponse<CommentsEnabled>,
  IResponse<CommentsEnabled>
>;

type QueryResult = UseQueryResult<
  IResponse<CommentsEnabled>,
  IResponse<CommentsEnabled>
>;

export const commentsEnabledQueryOptions = (
  _protocol: ID,
  page: string,
  options?: QueryOption | undefined,
) =>
  queryOptions({
    ...options,
    queryKey: ['page-comments-enabled', page, _protocol],
    queryFn: () =>
      cax()
        .get(`protocols/comment-fields/group/?tab=${page}`)
        .then((res: AxiosResponse<IResponse<CommentsEnabled>>) => res.data)
        .catch((err: AxiosError<IResponse<CommentsEnabled>>) => {
          throw err.response?.data;
        }),
  });

export default function useCommentEnabled(
  protocol: ID,
  page: string,
  options?: QueryOption,
): [CommentsEnabled, QueryResult] {
  const commentsQuery = useQuery(
    commentsEnabledQueryOptions(protocol, page, options),
  );
  const commentCounts = useMemo(
    () => commentsQuery?.data?.data || {},
    [commentsQuery?.data?.data],
  );
  return [commentCounts, commentsQuery];
}
