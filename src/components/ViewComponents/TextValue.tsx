import { Box, Spoiler, Text, TextProps } from '@mantine/core';
import { isValidElement, useMemo } from 'react';
import ViewBase, { ViewBaseProps } from './components/ViewBase';
import { getComparedValue } from './components/utils/viewField.utils';

export interface TextValueProps extends TextProps {
  containerProps?: Omit<ViewBaseProps, 'label'>;
  label: React.ReactNode;
  value: React.ReactNode;
  oldValue?: React.ReactNode;
  diffState?: boolean;
}

export default function TextValue({
  value,
  label,
  containerProps,
  oldValue,
  diffState = false,
  ...rest
}: TextValueProps) {
  const fieldValue = useMemo(
    () =>
      getComparedValue({
        value: value as string | boolean,
        oldValue: oldValue as string | boolean,
        diffState,
      }),
    [value, oldValue, diffState],
  );
  return (
    <ViewBase {...containerProps} label={label}>
      {isValidElement(value) ? (
        value
      ) : (
        <Spoiler
          maxHeight={100}
          showLabel={
            <Text fz="xs" fw={400}>
              Show more...
            </Text>
          }
          hideLabel={
            <Text fz="xs" fw={400}>
              Show less...
            </Text>
          }
        >
          <Box fz="caption_l" c="dimmed" fw={400} {...rest}>
            {fieldValue || '-'}
          </Box>
        </Spoiler>
      )}
    </ViewBase>
  );
}
