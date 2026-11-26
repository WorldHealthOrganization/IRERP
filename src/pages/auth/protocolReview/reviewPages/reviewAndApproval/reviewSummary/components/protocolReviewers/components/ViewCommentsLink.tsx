import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useTranslation from '@hooks/useTranslation';
import { Button } from '@mantine/core';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { IconMessages } from '@tabler/icons-react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  COMMENTER_PARAM,
  REVIEW_TAB_PARAM,
  REVIEWER_COMMENTS_TAB,
} from '../../../../reviewerComments/constants';
import {
  countComments,
  filterByCommenter,
  reviewerCommenterKey,
} from '../../../../reviewerComments/utils/commenters.utils';

export default function ViewCommentsLink({
  reviewerName,
}: {
  reviewerName: string;
}) {
  const { id } = useParams<ProtocolReviewParams>();
  const { t } = useTranslation();
  const [, setSearchParams] = useSearchParams();
  const [comments] = useProtocolComments(id as ID);
  const key = reviewerCommenterKey(reviewerName);
  const count = countComments(filterByCommenter(comments, key));

  if (!reviewerName || count === 0) return null;
  return (
    <Button
      variant="light"
      size="xs"
      w="fit-content"
      leftSection={<IconMessages size={16} />}
      data-testid="view-reviewer-comments"
      onClick={() => {
        setSearchParams((params) => {
          params.set(REVIEW_TAB_PARAM, REVIEWER_COMMENTS_TAB);
          params.set(COMMENTER_PARAM, key);
          return params;
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    >
      {t('protocolReview.tabs.review.tabs.reviewerComments.viewComments', {
        count,
      })}
    </Button>
  );
}
