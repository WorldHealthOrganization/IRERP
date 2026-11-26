import { rem, TextInput, TextInputProps } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconSearch } from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';

interface SearchInputProps extends Omit<TextInputProps, 'onChange'> {
  timeout?: number;
  onChange: (value: string) => void;
  initialValue?: string;
}

export function SearchInput({
  timeout = 500,
  onChange,
  initialValue = '',
  value,
  ...props
}: SearchInputProps) {
  const [searchValue, setSearchValue] = useState(initialValue);
  const [debouncedValue] = useDebouncedValue(searchValue, timeout);
  const lastTypedValue = useRef<string | null>(null);

  useEffect(() => {
    onChange(debouncedValue);
  }, [debouncedValue]);

  // Keep internal text in sync when a controlled `value` changes externally
  // (e.g. URL-based filters cleared via a "Clear Filters" button). Values that
  // round-tripped through our own onChange are skipped so typing stays snappy.
  useEffect(() => {
    if (typeof value !== 'string') return;

    if (lastTypedValue.current === value) {
      lastTypedValue.current = null;
      return;
    }

    setSearchValue(value);
  }, [value]);

  const handleChange = (value: string) => {
    setSearchValue(value);
    lastTypedValue.current = value;

    if (value === '') {
      onChange('');
    }
  };

  return (
    <TextInput
      leftSection={<IconSearch size={18} />}
      variant="filled"
      w={rem(420)}
      size="sm"
      placeholder="Search..."
      classNames={{
        input:
          'bg-[#f9f9f9] border border-gray-0 focus:border-gray-300 focus:ring-0',
      }}
      value={searchValue}
      onChange={(e) => handleChange(e.target.value)}
      {...props}
    />
  );
}
