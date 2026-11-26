import type { IResponse } from '@/interface/api.interface';
import {
  CommentsFlagged,
  PageCommentsFlagged,
} from '@/interface/comment.interface';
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
  IResponse<CommentsFlagged>,
  IResponse<CommentsFlagged>,
  IResponse<CommentsFlagged>
>;

type QueryResult = UseQueryResult<
  IResponse<CommentsFlagged>,
  IResponse<CommentsFlagged>
>;

export const commentsFlaggedQueryOptions = (
  protocol: ID,
  options?: QueryOption | undefined,
) =>
  queryOptions({
    ...options,
    queryKey: ['page-comments-flagged', protocol],
    queryFn: () =>
      cax()
        .get(`/protocols/comments/flagged-fields/?protocol=${protocol}`)
        .then((res: AxiosResponse<IResponse<CommentsFlagged>>) => res.data)
        .catch((err: AxiosError<IResponse<CommentsFlagged>>) => {
          throw err.response?.data;
        }),
    enabled: !!protocol,
  });

export default function useCommentFlagged(
  protocol: ID,
  page: string,
  options?: QueryOption,
): [PageCommentsFlagged, QueryResult] {
  const commentsQuery = useQuery(
    commentsFlaggedQueryOptions(protocol, options),
  );
  const commentFlagged = useMemo(
    () => commentsQuery?.data?.data?.[page as keyof CommentsFlagged] || {},
    [commentsQuery?.data?.data, page],
  );

  return [commentFlagged, commentsQuery];
}
