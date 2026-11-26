import useTranslation from '@hooks/useTranslation';
import { Button, Checkbox, Group, Text } from '@mantine/core';
import useCommentSelection from '../hooks/useCommentSelection';
import { REVIEWER_COMMENTS_PREFIX } from '../constants';

interface ICommentListToolbarProps {
  selection: ReturnType<typeof useCommentSelection>;
  canSelect: boolean;
  visibleCount: number;
}

export default function CommentListToolbar({
  selection,
  canSelect,
  visibleCount,
}: ICommentListToolbarProps) {
  const { t } = useTranslation();
  const { selectedIds, selectableIds, allSelected } = selection;
  const selectedCount = selectedIds.length;

  return (
    <Group justify="space-between" gap="sm">
      {canSelect && selectableIds.length > 0 ? (
        <Checkbox
          size="xs"
          label={t(`${REVIEWER_COMMENTS_PREFIX}.bulk.selectAll`)}
          checked={allSelected}
          indeterminate={selectedCount > 0 && !allSelected}
          onChange={selection.toggleAll}
          data-testid="select-all"
        />
      ) : (
        <Text fz="caption_l" c="dimmed">
          {t(`${REVIEWER_COMMENTS_PREFIX}.commentCount`, {
            count: visibleCount,
          })}
        </Text>
      )}
      {selectedCount > 0 && (
        <Group gap="xs" data-testid="bulk-actions">
          <Button
            size="xs"
            variant="default"
            loading={selection.isKeepingInternal}
            onClick={selection.keepInternal}
          >
            {t(`${REVIEWER_COMMENTS_PREFIX}.bulk.keepInternal`, {
              count: selectedCount,
            })}
          </Button>
          <Button
            size="xs"
            color="green"
            loading={selection.isResolving}
            onClick={selection.resolveSelected}
          >
            {t(`${REVIEWER_COMMENTS_PREFIX}.bulk.resolveSelected`, {
              count: selectedCount,
            })}
          </Button>
        </Group>
      )}
    </Group>
  );
}
