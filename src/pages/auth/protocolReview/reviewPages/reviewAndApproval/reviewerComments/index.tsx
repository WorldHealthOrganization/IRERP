import { PROTOCOL_STAGES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useTranslation from '@hooks/useTranslation';
import { Alert, Card, Flex, rem, Stack, Text } from '@mantine/core';
import CommentListSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/reviewAndApprovalSkeletons.tsx/CommentListSkeleton';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { IconFlag } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import EmptyState from '../reviewSummary/components/EmptyState';
import useReviewSummary from '../reviewSummary/hooks/useReviewSummary';
import CommentListToolbar from './components/CommentListToolbar';
import CommentSections from './components/CommentSections';
import CommentStatusTabs from './components/CommentStatusTabs';
import PersonFilter from './components/PersonFilter';
import ReviewerSummary from './components/ReviewerSummary';
import SectionFilter from './components/SectionFilter';
import { ALL_COMMENTERS, REVIEWER_COMMENTS_PREFIX } from './constants';
import useCommentFilters from './hooks/useCommentFilters';
import useCommentPeople from './hooks/useCommentPeople';
import useCommentSelection from './hooks/useCommentSelection';
import { countComments } from './utils/commenters.utils';

export default function ReviewerComments() {
  const { id } = useParams<ProtocolReviewParams>();
  const { t } = useTranslation();
  const { isSubmitter, isSecretaryRole, protocol, stage } = useReviewSummary();
  const [comments, { isLoading }] = useProtocolComments(id as ID);
  const [reviewers] = useProtocolReviewer({
    queryOptions: { enabled: !!id && isSecretaryRole },
  });

  const { people, personByKey, authorOf, reviewerOf } = useCommentPeople({
    comments,
    reviewers: isSecretaryRole ? reviewers : [],
  });
  const filters = useCommentFilters({ comments, personByKey, isSecretaryRole });
  const canManage =
    isSecretaryRole &&
    !!protocol?.permissions?.can_comment &&
    stage !== PROTOCOL_STAGES.PENDING_RESUBMISSION;
  const canSelect = canManage && filters.status === 'to_send';
  const selection = useCommentSelection({
    visible: filters.visible,
    canSelect,
  });

  const selectedReviewer =
    filters.commenter !== ALL_COMMENTERS
      ? reviewerOf(filters.commenter)
      : undefined;

  const renderBody = () => {
    if (isLoading) return <CommentListSkeleton />;
    if (!comments.length && !people.length) {
      return (
        <EmptyState
          title={t(`${REVIEWER_COMMENTS_PREFIX}.emptyTitle`)}
          description={t(
            isSubmitter
              ? `${REVIEWER_COMMENTS_PREFIX}.emptySubmitter`
              : `${REVIEWER_COMMENTS_PREFIX}.emptyDesc`,
          )}
        />
      );
    }
    return (
      <Stack gap="md">
        <Flex
          direction={{ base: 'column', sm: 'row' }}
          wrap="wrap"
          gap="sm"
          align={{ base: 'stretch', sm: 'flex-end' }}
        >
          <PersonFilter
            people={people}
            personByKey={personByKey}
            totalCount={countComments(comments)}
            value={filters.commenter}
            onChange={(value) => {
              selection.clear();
              filters.setCommenter(value);
            }}
          />
          <SectionFilter
            groups={filters.filtered}
            value={filters.section}
            onChange={filters.setSection}
          />
        </Flex>

        {selectedReviewer && (
          <ReviewerSummary
            reviewer={selectedReviewer}
            color={personByKey.get(filters.commenter)?.color ?? 'gray'}
          />
        )}

        {isSecretaryRole && (
          <CommentStatusTabs
            value={filters.status}
            counts={filters.statusCounts}
            onChange={(value) => {
              selection.clear();
              filters.setStatus(value);
            }}
          />
        )}

        {filters.status === 'to_send' && filters.statusCounts.to_send > 0 && (
          <Alert
            color="orange"
            variant="light"
            icon={<IconFlag size={18} />}
            data-testid="for-researcher-note"
          >
            <Text fz="caption_l">
              {t(`${REVIEWER_COMMENTS_PREFIX}.forResearcherNote`, {
                count: filters.statusCounts.to_send,
              })}
            </Text>
          </Alert>
        )}

        <CommentListToolbar
          selection={selection}
          canSelect={canSelect}
          visibleCount={countComments(filters.visible)}
        />

        <CommentSections
          groups={filters.visible}
          authorOf={authorOf}
          showFormLink={!isSubmitter}
          showActions={canManage}
          selection={canSelect ? selection : undefined}
        />
      </Stack>
    );
  };

  return (
    <Card
      radius="xxl"
      bg="white"
      p={{ base: 'md', sm: rem(24) }}
      data-testid="reviewer-comments"
    >
      <Stack gap="lg">
        <Stack gap={0}>
          <Text fz="body_m" fw={500}>
            {t(`${REVIEWER_COMMENTS_PREFIX}.title`)}
          </Text>
          <Text fz="caption_m" c="dimmed">
            {t(
              isSubmitter
                ? `${REVIEWER_COMMENTS_PREFIX}.descSubmitter`
                : `${REVIEWER_COMMENTS_PREFIX}.desc`,
            )}
          </Text>
        </Stack>
        {renderBody()}
      </Stack>
    </Card>
  );
}
