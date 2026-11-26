import { Popover, TextInput, TextInputProps } from '@mantine/core';
import { YearPicker, YearPickerInputProps } from '@mantine/dates';
import { omit } from '@utils/objectUtils';
import { useState } from 'react';

export interface YearInputProps extends Omit<
  YearPickerInputProps,
  'value' | 'onChange'
> {
  value?: number | null;
  onChange?: (year: number | null) => void;
  textInputProps?: Omit<TextInputProps, 'value' | 'onChange'>;
  // label?: string;
  // placeholder?: string;
  // error?: string;
}

const YearInput: React.FC<YearInputProps> = ({
  value,
  onChange,
  textInputProps,
  label,
  placeholder,
  error,
  ...pickerProps
}) => {
  const [opened, setOpened] = useState(false);

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-start"
      withArrow
    >
      <Popover.Target>
        <TextInput
          {...textInputProps}
          label={label ?? ''}
          placeholder={placeholder ?? ''}
          value={value ? value.toString() : ''}
          data-testid="year-input"
          readOnly
          error={error}
          disabled={pickerProps?.disabled}
          onClick={() => setOpened((prev) => !prev)}
          styles={{
            ...textInputProps?.styles,
            label: {
              width: '100%',
              ...(textInputProps?.styles &&
                'label' in textInputProps.styles &&
                textInputProps?.styles?.label),
            },
          }}
        />
      </Popover.Target>
      <Popover.Dropdown>
        <YearPicker
          {...omit(pickerProps, ['onCopy'])}
          value={value ? new Date(value, 0) : null}
          onChange={(date) => {
            const year = date instanceof Date ? date.getFullYear() : null;
            onChange?.(year);
            setOpened(false);
          }}
        />
      </Popover.Dropdown>
    </Popover>
  );
};

export default YearInput;
