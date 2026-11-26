import { Box, rem, Stack, StackProps, Text, TextProps } from '@mantine/core';
import React, { PropsWithChildren } from 'react';

export type ViewLabelProps = Partial<TextProps>;

export function ViewLabel({
  children,
  ...rest
}: PropsWithChildren<ViewLabelProps>) {
  const props = {
    fz: 'caption_l',
    fw: 500,
    ...rest,
  };
  return (
    <Box>
      <Text {...props}>{children}</Text>
    </Box>
  );
}

export type ViewBaseProps = StackProps & {
  label: React.ReactNode;
  labelProps?: Partial<ViewLabelProps>;
};

export default function ViewBase({
  label,
  labelProps,
  children,
  ...rest
}: PropsWithChildren<ViewBaseProps>) {
  const props = {
    ...rest,
    gap: rest.gap || rem(4),
  };
  return (
    <Stack {...props}>
      {label && <ViewLabel {...labelProps}>{label}</ViewLabel>}
      {children}
    </Stack>
  );
}
