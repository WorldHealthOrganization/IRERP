import { PROTOCOL_STAGES, PROTOCOL_STATUS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import useCommentBulkActionsMutation, {
  useCommentBulkResolveMutation,
} from '@hooks/comments/useCommentBulkActionsMutation';
import {
  Alert,
  Button,
  Checkbox,
  Chip,
  Group,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import CommentListSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/reviewAndApprovalSkeletons.tsx/CommentListSkeleton';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import CommentList, {
  useCommentTabTitle,
} from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/CommentList';
import useTranslation from '@hooks/useTranslation';
import { IconInfoCircle } from '@tabler/icons-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import useReviewSummary from '../../hooks/useReviewSummary';

export default function FlaggedComments({
  withHeader = true,
}: {
  withHeader?: boolean;
} = {}) {
  const { id } = useParams<ProtocolReviewParams>();
  const [comments, { isLoading }] = useProtocolComments(id as ID, {
    filters: 'is_actionable=true',
  });

  const { isSecretaryRole, isAssistantSecretaryRole, protocol, status, stage } =
    useReviewSummary();
  // While the protocol is with the researcher, flagged comments are frozen
  const isPendingResubmission = stage === PROTOCOL_STAGES.PENDING_RESUBMISSION;
  const [selectedIds, setSelectedIds] = useState<ID[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const tabTitle = useCommentTabTitle();
  const { t } = useTranslation();
  const bulkMutation = useCommentBulkActionsMutation({
    onSuccess: () => setSelectedIds([]),
  });
  const resolveAllMutation = useCommentBulkResolveMutation({
    onSuccess: () => setSelectedIds([]),
  });
  const canManageComments =
    isSecretaryRole &&
    !!protocol?.permissions?.can_comment &&
    !isPendingResubmission;
  const topLevelIds = comments.flatMap((tab) =>
    tab.comments.filter((c) => !c.is_resolved).map((c) => c.id),
  );
  const handleResolveAll = () =>
    modals.openConfirmModal({
      title: 'Resolve all flagged comments?',
      children: (
        <Text size="sm">
          All {topLevelIds.length} flagged comment(s) and their replies will be
          marked as resolved and will no longer be sent to the researcher.
        </Text>
      ),
      labels: { confirm: 'Resolve all', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: () => resolveAllMutation.mutate({ ids: topLevelIds }),
    });
  const allSelected =
    topLevelIds.length > 0 && selectedIds.length === topLevelIds.length;

  const flaggedCommentsOptions = isSecretaryRole
    ? {
        title: 'secretary.flaggedComments.title',
        desc: 'secretary.flaggedComments.desc',
      }
    : {
        title: 'submitter.pendingActions.title',
        desc: 'submitter.pendingActions.desc',
      };

  const visibleTab = comments.some((tab) => tab.tab === activeTab)
    ? activeTab
    : 'all';

  if (isLoading) {
    return <CommentListSkeleton />;
  }

  if (!comments.length) {
    // Nothing left to send back: the lead can complete the screening, the
    // assistant can forward it to the lead with overall comments
    return isSecretaryRole &&
      status === PROTOCOL_STATUS.INITIAL_SCREENING &&
      !isPendingResubmission ? (
      <Alert color="blue" variant="light" icon={<IconInfoCircle />}>
        <Translation
          prefix="protocolReview.tabs.review.tabs.reviewSummary"
          tkey={
            isAssistantSecretaryRole
              ? 'secretary.noFlaggedCommentsAssistant'
              : 'secretary.noFlaggedComments'
          }
        />
      </Alert>
    ) : null;
  }

  return (
    <Stack>
      {withHeader && (
        <Stack gap={0}>
          <Text size="body_l" fw={500}>
            <Translation
              prefix="protocolReview.tabs.review.tabs.reviewSummary"
              tkey={flaggedCommentsOptions.title}
            />
          </Text>
          <Text size="body_s" fw={400} c="dimmed">
            <Translation
              prefix="protocolReview.tabs.review.tabs.reviewSummary"
              tkey={flaggedCommentsOptions.desc}
            />
          </Text>
        </Stack>
      )}
      {canManageComments && (
        <Group justify="space-between">
          <Checkbox
            size="xs"
            label="Select all"
            checked={allSelected}
            indeterminate={selectedIds.length > 0 && !allSelected}
            onChange={() => setSelectedIds(allSelected ? [] : topLevelIds)}
          />
          <Group gap="xs">
            <Button
              size="xs"
              variant="light"
              color="gray"
              disabled={!selectedIds.length}
              loading={bulkMutation.isPending}
              onClick={() =>
                bulkMutation.mutate({ ids: selectedIds, internal: true })
              }
            >
              Keep selected internal ({selectedIds.length})
            </Button>
            <Button
              size="xs"
              variant="light"
              color="green"
              disabled={!topLevelIds.length}
              loading={resolveAllMutation.isPending}
              onClick={handleResolveAll}
            >
              Resolve all
            </Button>
          </Group>
        </Group>
      )}
      {comments.length > 1 && (
        <Chip.Group
          multiple={false}
          value={visibleTab}
          onChange={(value) => setActiveTab(value as string)}
        >
          <Group gap="xs" data-testid="flagged-comment-filters">
            <Chip value="all" size="xs" variant="light">
              {t(
                'protocolReview.tabs.review.tabs.reviewSummary.management.allSections',
              )}{' '}
              {comments.reduce((n, tab) => n + tab.comments.length, 0)}
            </Chip>
            {comments.map((tab) => (
              <Chip key={tab.tab} value={tab.tab} size="xs" variant="light">
                {tabTitle(tab.tab)} {tab.comments.length}
              </Chip>
            ))}
          </Group>
        </Chip.Group>
      )}
      <CommentList
        data={
          visibleTab === 'all'
            ? comments
            : comments.filter((tab) => tab.tab === visibleTab)
        }
        enhancedResolveButton
        selection={
          canManageComments
            ? {
                selectedIds,
                onToggle: (commentId) =>
                  setSelectedIds((prev) =>
                    prev.includes(commentId)
                      ? prev.filter((x) => x !== commentId)
                      : [...prev, commentId],
                  ),
              }
            : undefined
        }
      />
    </Stack>
  );
}
