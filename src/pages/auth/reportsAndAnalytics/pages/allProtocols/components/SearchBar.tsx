import { TextInput } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconSearch } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

interface SearchBarProps {
  onSearchChange: (query: string) => void;
}

export default function SearchBar({ onSearchChange }: SearchBarProps) {
  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearch] = useDebouncedValue(searchValue, 500);

  useEffect(() => {
    onSearchChange(debouncedSearch);
  }, [debouncedSearch, onSearchChange]);

  return (
    <TextInput
      placeholder="Search protocols..."
      leftSection={<IconSearch size={16} />}
      size="xs"
      radius={'md'}
      style={{ flex: 1 }}
      value={searchValue}
      onChange={(e) => setSearchValue(e.currentTarget.value)}
    />
  );
}
