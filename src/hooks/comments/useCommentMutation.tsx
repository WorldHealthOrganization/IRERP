import { IResponse } from '@/interface/api.interface';
import { Comment, CommentFormType } from '@/interface/comment.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { ErrorState } from '@pages/errorElements';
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

interface CommentMutationArgs {
  mode: 'post' | 'patch' | 'delete';
  id: ID | null;
  options?: Partial<
    UseMutationOptions<
      IResponse<Comment>,
      IResponse<CommentFormType>,
      CommentFormType
    >
  >;
}

export function commentMutationOptions(
  { mode, id, options }: CommentMutationArgs,
  // Route params come from the hook below (hooks cannot be called here)
  { id: protocolId }: Partial<ProtocolReviewParams>,
) {
  switch (mode) {
    case 'post':
      return mutationOptions({
        ...options,
        mutationKey: ['postComment'],
        mutationFn: (newComment: CommentFormType) => {
          return cax()
            .post('protocols/comments/', newComment)
            .then((res: AxiosResponse<IResponse<Comment>>) => res.data)
            .catch((err: AxiosError<IResponse<Comment>>) => {
              throw err.response?.data as IResponse<Comment>;
            });
        },
        onSuccess: (data: IResponse<Comment>, ...rest) => {
          queryClient.invalidateQueries(
            commentsOnPageQueryOptions(
              String(data?.data?.protocol || protocolId),
              data?.data?.tab,
            ),
          );
          queryClient.invalidateQueries(
            commentsFlaggedQueryOptions(
              String(data?.data?.protocol || protocolId),
            ),
          );
          options?.onSuccess?.(data, ...rest);
        },
        onError: (error: IResponse<CommentFormType>) => {
          toastError(error?.error);
        },
      });
    case 'patch':
      return mutationOptions({
        ...options,
        mutationKey: ['updateComment', id],
        mutationFn: (updatedComment: Partial<CommentFormType>) => {
          return cax()
            .patch(
              `protocols/comments/${id}/?protocol=${updatedComment.protocol || protocolId}`,
              updatedComment,
            )
            .then((res: AxiosResponse<IResponse<Comment>>) => res.data)
            .catch((err: AxiosError<IResponse<Comment>>) => {
              throw err.response?.data as IResponse<Comment>;
            });
        },
        onSuccess: (data: IResponse<Comment>, ...rest) => {
          queryClient.invalidateQueries(
            commentsOnPageQueryOptions(
              String(data?.data?.protocol || protocolId),
              data?.data?.tab,
            ),
          );
          queryClient.invalidateQueries(
            commentOnFieldQueryOptions(
              data?.data?.protocol || (protocolId as ID),
              data?.data?.field_name,
              data?.data?.tab,
            ),
          );
          options?.onSuccess?.(data, ...rest);
        },
        onError: (error: IResponse<CommentFormType>) => {
          toastError(error?.error);
        },
      });
    case 'delete':
      return mutationOptions({
        ...options,
        mutationKey: ['deleteComment', id],
        mutationFn: (comment: Partial<CommentFormType>) => {
          return cax()
            .delete(
              `protocols/comments/${id}/?protocol=${comment.protocol || protocolId}`,
            )
            .then((res: AxiosResponse<IResponse<Comment>>) => res.data)
            .catch((err: AxiosError<IResponse<Comment>>) => {
              throw err.response?.data as IResponse<Comment>;
            });
        },
        onSuccess: (data: IResponse<Comment>, ...rest) => {
          options?.onSuccess?.(data, ...rest);
        },
        onError: (error: IResponse<CommentFormType>) => {
          toastError(error?.error);
        },
      });
    default:
      throw new ErrorState({
        errorType: 'badRequest',
        message: `Invalid mode: ${mode}. Expected 'post', 'patch', or 'delete'.`,
        isPageError: false,
      });
  }
}

export default function useCommentMutation(args: CommentMutationArgs) {
  const params = useParams<ProtocolReviewParams>();
  return useMutation(commentMutationOptions(args, params));
}
