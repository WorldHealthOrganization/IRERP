import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

const RELATED_LISTS = ['/irc/assistant-members/', '/meetings'];

export default function useRefreshReviewOnAction(protocolId?: ID) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!protocolId) return;
    // The id on its own, not as part of a longer number
    const idPattern = new RegExp(`(^|[^0-9])${protocolId}([^0-9]|$)`);

    return queryClient.getMutationCache().subscribe((event) => {
      if (
        event.type !== 'updated' ||
        event.action.type !== 'success' ||
        !event.mutation
      ) {
        return;
      }
      queryClient.invalidateQueries({
        refetchType: 'active',
        predicate: ({ queryKey }) => {
          const first = String(queryKey[0] ?? '');
          return (
            RELATED_LISTS.some((url) => first.startsWith(url)) ||
            idPattern.test(JSON.stringify(queryKey))
          );
        },
      });
    });
  }, [protocolId, queryClient]);
}
