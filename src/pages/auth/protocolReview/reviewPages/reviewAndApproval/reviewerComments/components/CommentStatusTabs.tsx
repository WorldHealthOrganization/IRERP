import useTranslation from '@hooks/useTranslation';
import { Tabs } from '@mantine/core';
import { COMMENT_STATUSES, REVIEWER_COMMENTS_PREFIX } from '../constants';
import { TCommentStatus } from '../types';

interface ICommentStatusTabsProps {
  value: TCommentStatus;
  counts: Record<TCommentStatus, number>;
  onChange: (value: string) => void;
}

export default function CommentStatusTabs({
  value,
  counts,
  onChange,
}: ICommentStatusTabsProps) {
  const { t } = useTranslation();
  return (
    <Tabs value={value} onChange={(next) => next && onChange(next)}>
      <Tabs.List
        data-testid="comment-status-filter"
        style={{ flexWrap: 'nowrap', overflowX: 'auto' }}
      >
        {COMMENT_STATUSES.map((status) => (
          <Tabs.Tab
            key={status}
            value={status}
            fz="caption_l"
            fw={500}
            style={{ whiteSpace: 'nowrap' }}
          >
            {`${t(`${REVIEWER_COMMENTS_PREFIX}.status.${status}`)} (${counts[status]})`}
          </Tabs.Tab>
        ))}
      </Tabs.List>
    </Tabs>
  );
}
