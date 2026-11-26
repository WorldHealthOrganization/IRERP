import { Text, TextProps, Title, TitleProps } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { PropsWithChildren } from 'react';

type TextEllipsisProps = {
  as?: typeof Text | typeof Title;
  pointer?: boolean;
} & (TextProps | TitleProps);
export default function TextEllipsis({
  children,
  lineClamp = 1,
  as: As = Text,
  pointer = false,
  ...props
}: PropsWithChildren<TextEllipsisProps>) {
  const [opened, { toggle }] = useDisclosure(false);
  const getLines = () => {
    if (opened) {
      return undefined;
    }
    return lineClamp;
  };

  function handleToggle(event: React.MouseEvent) {
    event.stopPropagation();
    toggle();
  }
  type AsProps = typeof As extends typeof Text
    ? TextProps
    : typeof As extends typeof Title
      ? TitleProps
      : object;

  return (
    <As
      {...(props as AsProps)}
      lineClamp={getLines()}
      style={{
        cursor: pointer ? 'pointer' : undefined,
        ...props.style,
      }}
      onClick={handleToggle}
    >
      {children}
    </As>
  );
}
