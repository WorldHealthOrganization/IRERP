import { IProtocolComment } from '@/interface/protocol.interface';
import useCommentBulkActionsMutation, {
  useCommentBulkResolveMutation,
} from '@hooks/comments/useCommentBulkActionsMutation';
import useTranslation from '@hooks/useTranslation';
import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useState } from 'react';
import { REVIEWER_COMMENTS_PREFIX } from '../constants';

interface IUseCommentSelectionProps {
  visible: IProtocolComment[];
  canSelect: boolean;
}

export default function useCommentSelection({
  visible,
  canSelect,
}: IUseCommentSelectionProps) {
  const { t } = useTranslation();
  const [selectedIds, setSelectedIds] = useState<ID[]>([]);
  const clear = () => setSelectedIds([]);
  const bulkMutation = useCommentBulkActionsMutation({ onSuccess: clear });
  const resolveMutation = useCommentBulkResolveMutation({ onSuccess: clear });

  const selectableIds = canSelect
    ? visible.flatMap((g) => g.comments.map((c) => c.id))
    : [];
  const allSelected =
    selectableIds.length > 0 &&
    selectableIds.every((i) => selectedIds.includes(i));

  const toggle = (commentId: ID) =>
    setSelectedIds((ids) =>
      ids.includes(commentId)
        ? ids.filter((i) => i !== commentId)
        : [...ids, commentId],
    );
  const toggleAll = () => setSelectedIds(allSelected ? [] : selectableIds);

  const keepInternal = () =>
    bulkMutation.mutate({ ids: selectedIds, internal: true });

  const resolveSelected = () =>
    modals.openConfirmModal({
      title: t(`${REVIEWER_COMMENTS_PREFIX}.bulk.resolveTitle`),
      children: (
        <Text size="sm">
          {t(`${REVIEWER_COMMENTS_PREFIX}.bulk.resolveDesc`, {
            count: selectedIds.length,
          })}
        </Text>
      ),
      labels: {
        confirm: t(`${REVIEWER_COMMENTS_PREFIX}.bulk.resolve`),
        cancel: t(`${REVIEWER_COMMENTS_PREFIX}.bulk.cancel`),
      },
      confirmProps: { color: 'green' },
      onConfirm: () => resolveMutation.mutate({ ids: selectedIds }),
    });

  return {
    selectedIds,
    selectableIds,
    allSelected,
    isSelected: (commentId: ID) => selectedIds.includes(commentId),
    clear,
    toggle,
    toggleAll,
    keepInternal,
    resolveSelected,
    isKeepingInternal: bulkMutation.isPending,
    isResolving: resolveMutation.isPending,
  };
}
