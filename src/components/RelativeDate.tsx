import useTranslation from '@hooks/useTranslation';
import { Text, TextProps, Tooltip } from '@mantine/core';
import {
  formatDate,
  formatRelativeDate,
  isToday,
  isValidDate,
} from '@utils/date.utils';

interface IRelativeDateProps extends TextProps {
  date?: string | Date | null;
  prefix?: string;
}

export default function RelativeDate({
  date,
  prefix,
  ...textProps
}: IRelativeDateProps) {
  const { t } = useTranslation();
  if (!isValidDate(date)) {
    return (
      <Text span {...textProps}>
        -
      </Text>
    );
  }
  const relative = isToday(date)
    ? t('protocolReview.tabs.review.tabs.reviewSummary.management.today')
    : formatRelativeDate(date);
  return (
    <Tooltip label={formatDate(date)} withArrow>
      <Text span data-testid="relative-date" {...textProps}>
        {prefix ? `${prefix} ${relative}` : relative}
      </Text>
    </Tooltip>
  );
}
