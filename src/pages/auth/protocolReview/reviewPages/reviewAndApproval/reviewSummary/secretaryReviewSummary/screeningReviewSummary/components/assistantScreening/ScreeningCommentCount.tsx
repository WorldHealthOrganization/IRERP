import useTranslation from '@hooks/useTranslation';
import { Anchor, Group, Stack, Text } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { SCREENING } from '../../constants';
import { TAssistantScreening } from '../../hooks/useAssistantScreening';

export default function ScreeningCommentCount({
  screening,
  commentLine,
}: {
  screening: TAssistantScreening;
  commentLine: string;
}) {
  const { t } = useTranslation();
  const { commentCount, earlierCount, isResubmitted, openMyComments } =
    screening;

  return (
    <Stack gap={2}>
      <Group gap="sm">
        <Text fz="caption_l" data-testid="round-comment-count">
          {commentLine}
        </Text>
        {commentCount > 0 && (
          <Anchor
            component="button"
            type="button"
            fz="caption_l"
            fw={500}
            onClick={openMyComments}
          >
            <Group gap={4} wrap="nowrap">
              {t(`${SCREENING}.assistant.viewComments`)}
              <IconArrowRight size={14} />
            </Group>
          </Anchor>
        )}
      </Group>
      {isResubmitted && earlierCount > 0 && (
        <Text fz="caption_m" c="dimmed" data-testid="earlier-comments">
          {t(`${SCREENING}.assistant.earlierCommentCount`, {
            count: earlierCount,
          })}
        </Text>
      )}
    </Stack>
  );
}
