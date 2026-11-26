import { IListReponse } from '@/interface/api.interface';
import { Comment } from '@/interface/comment.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import cax from '@libs/cax';
import {
  queryOptions,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
} from '@tanstack/react-query';
import { kebabToSnakeCase } from '@utils/stringUtils';
import { AxiosError, AxiosResponse } from 'axios';
import { useParams } from 'react-router-dom';

type QueryOption = Omit<
  UseQueryOptions<
    IListReponse<Comment>,
    IListReponse<Comment>,
    IListReponse<Comment>
  >,
  'queryKey' | 'queryFn'
>;

type QueryResult = UseQueryResult<IListReponse<Comment>, IListReponse<Comment>>;

export const commentOnFieldQueryOptions = (
  protocol: ID,
  field?: string,
  page?: string,
  options?: QueryOption | undefined,
) =>
  queryOptions({
    ...options,
    enabled: !!protocol,
    queryKey: ['field-comments', protocol, field],
    queryFn: () =>
      cax()
        .get(
          `protocols/comments/threads/?protocol=${protocol}&tab=${kebabToSnakeCase(page as string)}&field_name=${field}`,
        )
        .then((res: AxiosResponse<IListReponse<Comment>>) => res.data)
        .catch((err: AxiosError<IListReponse<Comment>>) => {
          throw err.response?.data;
        }),
  });

export default function useFieldComment(
  field: string,
  options?: QueryOption,
): [Comment[], QueryResult] {
  const { id, step } = useParams<ProtocolReviewParams>();
  const commentQuery = useQuery(
    commentOnFieldQueryOptions(id as ID, field, step as string, options),
  );
  const comment = commentQuery?.data?.data?.results || [];
  return [comment, commentQuery];
}
