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
import { commentsOnPageQueryOptions } from './usePageComments';

// internal: true keeps the comment from the researcher, false sends it to them
type CommentFormType = {
  internal: boolean;
};

interface CommentActionsMutationArgs {
  id: ID | null;
  options?: Partial<
    UseMutationOptions<
      IResponse<Comment>,
      IResponse<CommentFormType>,
      CommentFormType
    >
  >;
}

export function commentActionsMutationOptions(
  { id, options }: CommentActionsMutationArgs,
  // Route params come from the hook below (hooks cannot be called here)
  { id: protocolId, step }: Partial<ProtocolReviewParams>,
) {
  return mutationOptions({
    ...options,
    mutationKey: ['postComment'],
    mutationFn: (newComment: CommentFormType) => {
      return cax()
        .post(
          `protocols/comments/${id}/actionable/?protocol=${protocolId}`,
          newComment,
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
          step as string,
          { enabled: true },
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

      options?.onSuccess?.(data, ...rest);
    },
    onError: (error: IResponse<CommentFormType>) => {
      toastError(error?.error);
    },
  });
}

export default function useCommentActionsMutation(
  args: CommentActionsMutationArgs,
) {
  const params = useParams<ProtocolReviewParams>();
  return useMutation(commentActionsMutationOptions(args, params));
}
