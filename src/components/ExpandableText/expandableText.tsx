import { rem, Text, TextProps, Tooltip } from '@mantine/core';

interface IExpandableTextProps {
  text: string;
  characterLimit: number;
  width?: number;
  textProps?: Omit<TextProps, 'children'>;
}

/**
 * Text cut at `characterLimit` characters with an ellipsis; the full text shows on
 * hover (replaces the "Show more / Show less" toggle).
 */
const ExpandableText = ({
  text,
  characterLimit,
  width,
  textProps,
}: IExpandableTextProps) => {
  const safeText = text ?? '';
  const isLong = safeText.length > characterLimit;

  return (
    <Tooltip
      label={safeText}
      multiline
      maw={rem(360)}
      withArrow
      openDelay={200}
      disabled={!isLong}
      events={{ hover: true, focus: true, touch: true }}
    >
      <Text
        fz="caption_l"
        fw={500}
        maw={rem(width ? width : 230)}
        style={{
          wordBreak: 'break-word',
          overflowWrap: 'break-word',
        }}
        {...textProps}
      >
        {isLong ? `${safeText.slice(0, characterLimit).trimEnd()}…` : safeText}
      </Text>
    </Tooltip>
  );
};

export default ExpandableText;
