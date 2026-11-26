import { ComboboxItem, rem, ScrollAreaProps, Text } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';

/**
 * Internal marker used to distinguish an option the user just created from a
 * persisted option. The prefix is stripped before the value reaches the form.
 */
export const NEW_VALUE_PREFIX = 'NEW:';

export const stripNewValuePrefix = (value: string) =>
  value.slice(NEW_VALUE_PREFIX.length);

export const startsWithNewValue = (value: string) =>
  value.startsWith(NEW_VALUE_PREFIX);

export const isNewValue = (value: string) => value.includes(NEW_VALUE_PREFIX);

export const defaultScrollAreaProps: ScrollAreaProps = {
  type: 'always',
  scrollbars: 'y',
  scrollbarSize: rem(16),
};

export const defaultComboboxProps = {
  shadow: 'md',
} as const;

export const buildNewOption = (value: string): ComboboxItem => ({
  label: value,
  value,
});

/**
 * Default option renderer for created entries: a plus icon and a blue label so
 * they read as an action rather than a selection.
 */
export function renderNewOption({ option }: { option: ComboboxItem }) {
  return (
    <>
      <IconPlus size={18} />
      <Text c="blue">{option.label}</Text>
    </>
  );
}

export function renderPlainOption({ option }: { option: ComboboxItem }) {
  return <Text c="inherit">{option.label}</Text>;
}
