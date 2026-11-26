import {
  IGrandProtocolFormFields,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { useParams } from 'react-router-dom';
import useCommentEnabled from './useCommentEnabled';
import useCommentFlagged from './useCommentFlagged';
import { usePageComments } from './usePageComments';

export function useInitializeComments(page: keyof IGrandProtocolFormFields) {
  const { id } = useParams<ProtocolReviewParams>();
  const [, { isLoading: isCommentsEnabledLoading }] = useCommentEnabled(
    id as ID,
    page,
  );
  const [, { isLoading }] = usePageComments(id as ID, page);
  const [, { isLoading: isCommentFlaggedLoading }] = useCommentFlagged(
    id as ID,
    page,
  );

  return {
    isLoading: isLoading || isCommentsEnabledLoading || isCommentFlaggedLoading,
  };
}
