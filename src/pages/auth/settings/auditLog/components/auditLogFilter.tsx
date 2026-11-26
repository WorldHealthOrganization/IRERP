import ClearFilterButton from '@components/ClearFilterButton';
import { SearchInput } from '@components/SearchInput';
import { Flex, Group, NativeSelect, rem, Stack } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { IconCalendar, IconChevronDown, IconFilter } from '@tabler/icons-react';
import { hasActiveFilters } from '@utils/activeFilters';
type Filters = {
  verb: string;
  start_date: string;
  end_date: string;
  author: string;
};

interface AuditProps {
  filters: Partial<Filters>;
  setFilters: (filters: Partial<Filters>) => void;
}

const AuditLogFilter = ({ filters, setFilters }: AuditProps) => {
  const defaultQuery: Filters = {
    verb: '',
    start_date: '',
    end_date: '',
    author: '',
  };

  const handleClearFilters = () => {
    setFilters({
      author: '',
      verb: '',
      start_date: '',
      end_date: '',
    });
  };

  const showClearFilters = hasActiveFilters(
    filters as Record<string, unknown>,
    defaultQuery as Record<string, unknown>,
    ['model_name'],
  );

  const actionOptions = [
    { value: '', label: 'Type' },
    { value: 'created', label: 'Create' },
    { value: 'updated', label: 'Update' },
    { value: 'deleted', label: 'Delete' },
    { value: 'login', label: 'Login' },
    { value: 'registration', label: 'Registration' },
    { value: 'physical_visit', label: 'Physical Visit' },
    { value: 'status_change', label: 'Status Change' },
  ];
  return (
    <Stack mt={rem(16)}>
      <Flex align={'center'} gap={rem(16)}>
        <SearchInput
          value={filters?.author || ''}
          onChange={(value) => setFilters({ author: value })}
          placeholder="Search for users..."
          className="w-fit"
        />

        <Group gap={rem(4)} className="w-max">
          <NativeSelect
            leftSection={<IconFilter size={14} />}
            rightSection={<IconChevronDown size={14} />}
            data={actionOptions}
            size="xs"
            onChange={(value) =>
              setFilters({ verb: value?.currentTarget.value })
            }
          />
          <DatePickerInput
            allowSingleDateInRange
            id="appointment-date"
            type="range"
            size="xs"
            valueFormat="DD MMM, YYYY"
            rightSection={null}
            clearable
            placeholder="Date Range"
            leftSection={<IconCalendar size={18} />}
            fz="xs"
            classNames={{
              input: 'text-ellipsis overflow-hidden line-clamp-1',
            }}
            onChange={(value) => {
              if (value && value.length === 2) {
                const [start, end] = value.map((date) =>
                  date ? date.toLocaleDateString('en-CA') : '',
                );
                setFilters({
                  start_date: start,
                  end_date: end,
                });
              } else {
                setFilters({
                  start_date: '',
                  end_date: '',
                });
              }
            }}
          />
        </Group>
        {showClearFilters && (
          <ClearFilterButton onClick={handleClearFilters} size="xs" />
        )}
      </Flex>
    </Stack>
  );
};

export default AuditLogFilter;
