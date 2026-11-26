import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { kebabToSnakeCase } from '@utils/stringUtils';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useCommentEnabled from './useCommentEnabled';
import useCommentFlagged from './useCommentFlagged';
import { usePageComments } from './usePageComments';

export type FieldCommentMeta = {
  comments: number;
  withComment: boolean;
  withFlagged: boolean;
};

function getMetaKeys(reference: string, tab: string): string[] {
  const prefix = `${tab}.`;
  return reference.startsWith(prefix)
    ? [reference, reference.slice(prefix.length)]
    : [reference];
}

function pick(source: Record<string, unknown> | undefined, keys: string[]) {
  for (const key of keys) {
    if (source && key in source) return source[key];
  }
  return undefined;
}

export default function useFieldCommentMeta(
  reference: string,
): FieldCommentMeta {
  const { id, step } = useParams<ProtocolReviewParams>();
  const tab = kebabToSnakeCase(step ?? '');

  const [commentCounts, { isFetched: isPageCommentsFetched }] = usePageComments(
    id as ID,
    tab,
  );
  const [commentsEnabled] = useCommentEnabled(id as ID, tab);
  const [commentFlagged] = useCommentFlagged(id as ID, tab);

  return useMemo(() => {
    if (!isPageCommentsFetched || !reference) {
      return { comments: 0, withComment: false, withFlagged: false };
    }
    const keys = getMetaKeys(reference, tab);
    const comments = Number(pick(commentCounts, keys)) || 0;
    const withFlagged = !!pick(commentFlagged, keys);
    const enabled = pick(commentsEnabled, keys);
    // Keep fields with existing comments/flags commentable when not listed
    const withComment =
      enabled === undefined ? comments > 0 || withFlagged : !!enabled;

    return { comments, withComment, withFlagged };
  }, [
    isPageCommentsFetched,
    reference,
    tab,
    commentCounts,
    commentsEnabled,
    commentFlagged,
  ]);
}
