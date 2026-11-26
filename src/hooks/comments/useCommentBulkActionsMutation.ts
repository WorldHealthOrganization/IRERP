import { IResponse } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { protocolCommentQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { useMutation } from '@tanstack/react-query';
import toastError from '@utils/toastError';
import { AxiosError, AxiosResponse } from 'axios';
import { useParams } from 'react-router-dom';
import { commentsFlaggedQueryOptions } from './useCommentFlagged';

interface BulkCommentActionsArgs {
  ids: ID[];
  // true keeps the comments from the researcher, false sends them to them
  internal: boolean;
}

// Flagged lists, page/field comments and the review summary lists
function invalidateCommentLists(protocolId: ID) {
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
  // Comments on pages, fields and in the review summary lists
  [
    'field-comments',
    'page-comments',
    '/protocols/comments/group-by-tab/',
  ].forEach((key) =>
    queryClient.invalidateQueries({
      queryKey: [key],
      refetchType: 'all',
    }),
  );
}

export default function useCommentBulkActionsMutation(options?: {
  onSuccess?: () => void;
}) {
  const { id: protocolId } = useParams<ProtocolReviewParams>();
  return useMutation({
    mutationKey: ['bulkCommentActions', protocolId],
    mutationFn: ({ ids, internal }: BulkCommentActionsArgs) =>
      cax()
        .post(`protocols/comments/bulk-actionable/`, {
          protocol: protocolId,
          ids,
          internal,
        })
        .then((res: AxiosResponse<IResponse<{ updated: ID[] }>>) => res.data)
        .catch((err: AxiosError<IResponse<unknown>>) => {
          throw err.response?.data as IResponse<unknown>;
        }),
    onSuccess: () => {
      invalidateCommentLists(protocolId as ID);
      options?.onSuccess?.();
    },
    onError: (error: IResponse<unknown>) => {
      toastError(error?.error);
    },
  });
}

/** Resolves the given flagged comments (and their replies) in one call. */
export function useCommentBulkResolveMutation(options?: {
  onSuccess?: () => void;
}) {
  const { id: protocolId } = useParams<ProtocolReviewParams>();
  return useMutation({
    mutationKey: ['bulkResolveComments', protocolId],
    mutationFn: ({ ids }: { ids: ID[] }) =>
      cax()
        .post(`protocols/comments/bulk-resolve/`, {
          protocol: protocolId,
          ids,
        })
        .then((res: AxiosResponse<IResponse<{ updated: ID[] }>>) => res.data)
        .catch((err: AxiosError<IResponse<unknown>>) => {
          throw err.response?.data as IResponse<unknown>;
        }),
    onSuccess: () => {
      invalidateCommentLists(protocolId as ID);
      options?.onSuccess?.();
    },
    onError: (error: IResponse<unknown>) => {
      toastError(error?.error);
    },
  });
}
