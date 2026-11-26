import { IResponse } from '@/interface/api.interface';
import { Comment } from '@/interface/comment.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { protocolCommentQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolComments';
import {
  mutationOptions,
  useMutation,
  UseMutationOptions,
} from '@tanstack/react-query';
import toastError from '@utils/toastError';
import { AxiosError, AxiosResponse } from 'axios';
import { useParams } from 'react-router-dom';
import { commentOnFieldQueryOptions } from './useFieldComment';
import { commentsFlaggedQueryOptions } from './useCommentFlagged';
import { commentsOnPageQueryOptions } from './usePageComments';

interface CommentResolveMutationArgs {
  commentId: ID;
  options?: Partial<UseMutationOptions<IResponse<Comment>, IResponse<Comment>>>;
}

export function commentResolveMutationOptions(
  { commentId, options }: CommentResolveMutationArgs,
  // Route params come from the hook below (hooks cannot be called here)
  { id: protocolId }: Partial<ProtocolReviewParams>,
) {
  return mutationOptions({
    ...options,
    mutationKey: ['resolveComment', commentId],
    mutationFn: () => {
      return cax()
        .post(
          `protocols/comments/${commentId}/resolve/?protocol=${protocolId}`,
          {},
        )
        .then((res: AxiosResponse<IResponse<Comment>>) => res.data)
        .catch((err: AxiosError<IResponse<Comment>>) => {
          throw err.response?.data as IResponse<Comment>;
        });
    },
    onSuccess: (data: IResponse<Comment>, ...rest) => {
      queryClient.invalidateQueries({
        queryKey: commentsOnPageQueryOptions(
          String(data?.data?.protocol || protocolId),
          data?.data?.tab,
        ).queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: commentOnFieldQueryOptions(
          protocolId as ID,
          data.data.field_name,
          data.data.tab,
        ).queryKey,
        refetchType: 'all',
      });
      queryClient.invalidateQueries({
        queryKey: protocolCommentQueryOptions(
          protocolId as ID,
          {},
          'is_actionable=true',
        ).queryKey,
        refetchType: 'all',
      });
      queryClient.invalidateQueries({
        queryKey: commentsFlaggedQueryOptions(protocolId as ID).queryKey,
        refetchType: 'all',
      });
      options?.onSuccess?.(data, ...rest);
    },
    onError: (error: IResponse<Comment>) => {
      toastError(error?.error);
    },
  });
}

export default function useCommentResolveMutation(
  args: CommentResolveMutationArgs,
) {
  const params = useParams<ProtocolReviewParams>();
  return useMutation(commentResolveMutationOptions(args, params));
}
