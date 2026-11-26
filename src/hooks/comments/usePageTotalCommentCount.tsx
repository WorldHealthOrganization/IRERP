import { PROTOCOL_REVIEW_ROUTE_STEPS } from '@/constants/protocols';
import type { IResponse } from '@/interface/api.interface';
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

type ICommentsCount = Partial<Record<PROTOCOL_REVIEW_ROUTE_STEPS, number>>;

type QueryOption = Partial<
  UseQueryOptions<
    IResponse<ICommentsCount>,
    IResponse<ICommentsCount>,
    IResponse<ICommentsCount>
  >
>;

type QueryResult = UseQueryResult<
  IResponse<ICommentsCount>,
  IResponse<ICommentsCount>
>;

export const commentsTotalOnPageQueryOptions = (
  protocol: ID,
  options?: QueryOption | undefined,
) =>
  queryOptions({
    enabled: !!protocol,
    ...options,
    queryKey: ['page-comments-total', protocol],
    queryFn: () =>
      cax()
        .get(`protocols/comments/tab-counts/?protocol=${protocol}`)
        .then((res: AxiosResponse<IResponse<ICommentsCount>>) => res.data)
        .catch((err: AxiosError<IResponse<ICommentsCount>>) => {
          throw err.response?.data;
        }),
  });

export function usePageTotalCommentCount(
  protocol: ID,
  options?: QueryOption,
): {
  commentCounts: ICommentsCount;
  commentsQuery: QueryResult;
  hasComments: boolean;
} {
  const [protocolData] = useProtocolReview({
    protocolId: protocol,
  });

  const commentsQuery = useQuery(
    commentsTotalOnPageQueryOptions(protocol, {
      ...options,
      enabled: !!protocol && !!protocolData?.permissions?.can_read_comment,
    }),
  );

  const commentCounts = useMemo(
    () => commentsQuery?.data?.data || {},
    [commentsQuery?.data?.data],
  );

  const hasComments = useMemo(() => {
    return Object.values(commentCounts).some((count) => count > 0);
  }, [commentCounts]);

  return { commentCounts, commentsQuery, hasComments };
}
