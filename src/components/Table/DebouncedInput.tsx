import { MantineSize, NumberInput, TextInput } from '@mantine/core';
import { InputHTMLAttributes, useEffect, useState } from 'react';

export function DebouncedInput({
  value: initialValue,
  onChange,
  debounce = 200,
  defaultValue = '',
  type,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  value: string | number;
  onChange: (value: string | number) => void;
  debounce?: number;
  min?: number | undefined;
  max?: number | undefined;
  type: 'text' | 'number';
  step?: number | undefined;
  size?: (string & {}) | MantineSize | undefined;
}) {
  const [value, setValue] = useState<string | number>(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value);
    }, debounce);

    return () => clearTimeout(timeout);
  }, [value]);

  if (type === 'number') {
    return (
      <NumberInput
        {...props}
        w="100%"
        defaultValue={defaultValue as number}
        value={value ?? ''}
        onChange={(value) => {
          if (value === '') return setValue('');
          setValue(value as number);
        }}
      />
    );
  }

  return (
    <TextInput
      {...props}
      w="100%"
      defaultValue={defaultValue as string}
      value={value ?? ''}
      onChange={(e) => {
        setValue(e.target.value as string);
      }}
    />
  );
}
