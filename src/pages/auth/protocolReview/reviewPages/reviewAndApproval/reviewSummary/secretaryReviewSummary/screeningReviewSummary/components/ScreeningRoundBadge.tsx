import useTranslation from '@hooks/useTranslation';
import { Badge } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import { SCREENING } from '../constants';

export default function ScreeningRoundBadge({ round }: { round: number }) {
  const { t } = useTranslation();
  return (
    <Badge
      color="indigo"
      variant="light"
      tt="none"
      leftSection={<IconRefresh size={12} />}
      data-testid="screening-round"
    >
      {t(`${SCREENING}.screening.resubmitted.round`, { round })}
    </Badge>
  );
}
