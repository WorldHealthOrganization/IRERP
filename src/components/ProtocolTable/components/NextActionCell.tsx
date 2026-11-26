import { IProtocolNextAction } from '@/interface/protocol.interface';
import { Badge, Box, rem, Stack, Text, Tooltip } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

// Actions that need extra attention (something came back or went wrong)
const ATTENTION_KEYS = [
  'review_resubmission',
  'rescreen_resubmission',
  'screen_resubmission',
  'review_overdue',
  'replace_declined',
];

/**
 * Pill colours (Reviewers page palette, soft tint): blue for your action,
 * orange when it needs attention, grey when someone else has to act
 */
export function nextActionTone(nextAction: IProtocolNextAction) {
  if (!nextAction.is_my_action) return 'gray';
  return ATTENTION_KEYS.includes(nextAction.key) ? 'orange' : 'blue';
}

/**
 * The secretary's next action on a protocol: a soft pill with a dot, and the
 * stage (or progress / lead) under it. The full hint is in the tooltip.
 */
export default function NextActionCell({
  nextAction,
}: {
  nextAction?: IProtocolNextAction | null;
}) {
  if (!nextAction) {
    return (
      <Text fz="caption_l" c="dimmed">
        -
      </Text>
    );
  }
  const { label, hint, progress, lead_name, stage, is_my_action } = nextAction;
  const tone = nextActionTone(nextAction);
  const otherLead = !is_my_action && lead_name ? `Lead: ${lead_name}` : '';
  const subLine =
    otherLead || (stage ? normalizeSnakeCase(stage) : '') || progress || '';

  return (
    <Tooltip
      multiline
      w={rem(260)}
      withArrow
      events={{ hover: true, focus: true, touch: true }}
      label={
        <Stack gap={2}>
          <Text fz="xs">{hint}</Text>
          {progress && <Text fz="xs">Reviews: {progress}</Text>}
          {lead_name && <Text fz="xs">Lead: {lead_name}</Text>}
        </Stack>
      }
    >
      <Stack gap={4} maw={rem(170)} data-testid="next-action">
        <Badge
          size="md"
          radius="xl"
          c={`${tone}.8`}
          bg={`${tone}.1`}
          tt="none"
          fw={600}
          maw="100%"
          h="auto"
          py={4}
          data-tone={tone}
          data-mine={is_my_action}
          leftSection={
            <Box
              w={6}
              h={6}
              bg={`var(--mantine-color-${tone}-6)`}
              style={{ borderRadius: '50%' }}
            />
          }
          styles={{ label: { whiteSpace: 'normal', lineHeight: 1.25 } }}
        >
          {label}
        </Badge>
        {subLine && (
          <Text fz="xs" c="dimmed" truncate>
            {subLine}
          </Text>
        )}
      </Stack>
    </Tooltip>
  );
}
