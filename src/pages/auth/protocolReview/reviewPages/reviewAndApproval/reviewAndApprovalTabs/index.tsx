import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useTranslation from '@hooks/useTranslation';
import { Badge, Group, Tabs } from '@mantine/core';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useRefreshReviewOnAction from '@pages/auth/protocolReview/hooks/useRefreshReviewOnAction';
import { ReactNode } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import Decision from '../decision';
import ReviewerComments from '../reviewerComments';
import {
  COMMENTER_PARAM,
  REVIEW_TAB_PARAM,
  REVIEWER_COMMENTS_TAB,
} from '../reviewerComments/constants';
import { countComments } from '../reviewerComments/utils/commenters.utils';
import ReviewSummary from '../reviewSummary';
import useReviewSummary from '../reviewSummary/hooks/useReviewSummary';

const DEFAULT_TAB = 'review-summary';

export default function ReviewAndApprovalTabs() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isSecretaryRole, isReviewer, isSubmitter } = useReviewSummary();
  const [comments] = useProtocolComments(id as ID);
  useRefreshReviewOnAction(id as ID);
  const commentCount = countComments(comments);

  const showReviewerComments =
    isSecretaryRole || isReviewer || (isSubmitter && commentCount > 0);

  const tabs: { id: string; label: ReactNode }[] = [
    {
      id: DEFAULT_TAB,
      label: t('protocolReview.tabs.review.tabs.reviewSummary.title'),
    },
    ...(showReviewerComments
      ? [
          {
            id: REVIEWER_COMMENTS_TAB,
            label: (
              <Group gap={6} justify="center" wrap="nowrap">
                {t('protocolReview.tabs.review.tabs.reviewerComments.title')}
                {commentCount > 0 && (
                  <Badge size="sm" variant="light" color="blue">
                    {commentCount}
                  </Badge>
                )}
              </Group>
            ),
          },
        ]
      : []),
    {
      id: 'decision',
      label: t('protocolReview.tabs.review.tabs.decision.title'),
    },
  ];

  const requested = searchParams.get(REVIEW_TAB_PARAM) ?? DEFAULT_TAB;
  const activeTab = tabs.some((tab) => tab.id === requested)
    ? requested
    : DEFAULT_TAB;

  const changeTab = (value: string | null) =>
    setSearchParams(
      (params) => {
        if (!value || value === DEFAULT_TAB) params.delete(REVIEW_TAB_PARAM);
        else params.set(REVIEW_TAB_PARAM, value);
        if (value !== REVIEWER_COMMENTS_TAB) params.delete(COMMENTER_PARAM);
        return params;
      },
      { replace: true },
    );

  return (
    <Tabs
      value={activeTab}
      onChange={changeTab}
      variant="pills"
      radius="xl"
      keepMounted={false}
      classNames={{
        root: '!p-0',
        list: '!bg-[var(--mantine-color-gray-2)] !rounded-xl !p-1 !border-0',
        tab: 'data-[active=true]:bg-white !font-medium !text-[16px] !text-[#0F132499] !p-4 !rounded-xl',
      }}
    >
      <Tabs.List grow>
        {tabs.map((tab) => (
          <Tabs.Tab value={tab.id} key={tab.id}>
            {tab.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>

      <Tabs.Panel value={DEFAULT_TAB} pt="xs">
        <ReviewSummary />
      </Tabs.Panel>
      {showReviewerComments && (
        <Tabs.Panel value={REVIEWER_COMMENTS_TAB} pt="xs">
          <ReviewerComments />
        </Tabs.Panel>
      )}
      <Tabs.Panel value="decision" pt="xs">
        <Decision />
      </Tabs.Panel>
    </Tabs>
  );
}
