import filterIcon from '@/assets/filterIcon.svg';
import ClearFilterButton from '@components/ClearFilterButton';
import { SearchInput } from '@components/SearchInput';
import {
  Badge,
  Button,
  Flex,
  Group,
  Image,
  rem,
  useMantineTheme,
} from '@mantine/core';
import { hasActiveFilters } from '@utils/activeFilters';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
type Filters = {
  status?: string;
  role?: string;
  query?: string;
  member?: string;
  platform_role?: string;
};

interface ManagementProps {
  filters: Filters;
  setFilters: (filters: Partial<Filters>) => void;
  open: () => void;
}

function UserManagementFilter({ filters, setFilters, open }: ManagementProps) {
  const theme = useMantineTheme();
  const [searchParams] = useSearchParams();

  const defaultQuery: Filters = {
    role: '',
    member: '',
    platform_role: '',
    status: '',
  };

  const handleClearFilters = () => {
    setFilters({
      query: '',
      role: '',
      member: '',
      platform_role: '',
      status: '',
    });
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery as Record<string, unknown>,
  );

  const filterCounts = useMemo(() => {
    let count = searchParams.size;
    for (const [key] of searchParams.entries()) {
      if (['offset', 'limit', 'query', 'sort_by', 'order'].includes(key)) {
        count--;
      }
    }
    return count;
  }, [searchParams.size]);

  return (
    <Flex align={'center'} wrap={'wrap'} justify="space-between">
      <SearchInput
        value={filters?.query || ''}
        onChange={(value) => setFilters({ query: value })}
        placeholder="Search for users..."
      />
      <Group ml={rem(300)} mx={'auto'} miw={rem(30)}>
        <Button
          variant="outline"
          size="compact-md"
          onClick={open}
          w={rem(110)}
          leftSection={
            <Image src={filterIcon} width={20} height={20} fit="contain" />
          }
          fw={400}
          radius={theme.radius.md}
          fz="caption_m"
          style={{
            border: '1px solid transparent',
            borderColor: theme.colors.gray[10],
          }}
        >
          Filters
          {filterCounts > 0 && (
            <Badge
              fz="caption_m"
              radius={theme.radius.sm}
              bg="gray.1"
              c="gray"
              fw={500}
              py={rem(8)}
              px={rem(4)}
              ml="sm"
              size="sm"
              style={{
                border: '1px solid gray',
              }}
            >
              {filterCounts}
            </Badge>
          )}
        </Button>
        {showClearFilters && (
          <ClearFilterButton onClick={handleClearFilters} size="compact-md" />
        )}
      </Group>
    </Flex>
  );
}

export default UserManagementFilter;
