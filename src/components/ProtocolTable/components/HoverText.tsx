import { rem, Text, TextProps, Tooltip } from '@mantine/core';

/** Text cut to `lines` lines; the full text shows on hover */
export default function HoverText({
  text,
  lines = 2,
  maw = 260,
  ...textProps
}: {
  text?: string | null;
  lines?: number;
  maw?: number;
} & TextProps) {
  if (!text) {
    return (
      <Text fz="caption_l" c="dimmed" {...textProps}>
        -
      </Text>
    );
  }
  return (
    <Tooltip
      label={text}
      multiline
      w={rem(360)}
      withArrow
      openDelay={200}
      events={{ hover: true, focus: true, touch: true }}
    >
      <Text
        fz="caption_l"
        c="gray.9"
        lineClamp={lines}
        maw={rem(maw)}
        style={{ cursor: 'default' }}
        {...textProps}
      >
        {text}
      </Text>
    </Tooltip>
  );
}
