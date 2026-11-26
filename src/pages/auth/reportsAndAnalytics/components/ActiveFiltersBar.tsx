import { Button, Group, Pill, Text } from '@mantine/core';
import { IconFilterOff } from '@tabler/icons-react';
import { useMemo } from 'react';
import { ActiveFilter, getActiveFilters } from '../data/filterLabels';
import useFilterLabels from '../hooks/useFilterLabels';

interface ActiveFiltersBarProps {
  filters: Record<string, unknown>;
  defaultFilters: Record<string, unknown>;
  onRemoveFilter: (key: string) => void;
  onClearAll: () => void;
}

export default function ActiveFiltersBar({
  filters,
  defaultFilters,
  onRemoveFilter,
  onClearAll,
}: ActiveFiltersBarProps) {
  const { resolveFilterLabel, isIdBasedFilter } = useFilterLabels();

  const activeFilters: ActiveFilter[] = useMemo(() => {
    const raw = getActiveFilters(filters, defaultFilters);
    return raw.map((filter) => {
      if (isIdBasedFilter(filter.key)) {
        const resolved = resolveFilterLabel(filter.key, filter.displayValue);
        if (resolved) {
          return { ...filter, displayValue: resolved };
        }
      }
      return filter;
    });
  }, [filters, defaultFilters, resolveFilterLabel, isIdBasedFilter]);

  if (activeFilters.length === 0) return null;

  return (
    <Group gap="xs" align="center" wrap="wrap">
      <Text size="xs" c="dimmed" fw={500} tt="uppercase">
        Active Filters:
      </Text>
      {activeFilters.map((filter) => (
        <Pill
          key={filter.key}
          size="sm"
          withRemoveButton
          onRemove={() => onRemoveFilter(filter.key)}
          styles={{
            root: {
              backgroundColor: 'var(--mantine-color-blue-0)',
              color: 'var(--mantine-color-blue-9)',
            },
          }}
        >
          {filter.label}: {filter.displayValue}
        </Pill>
      ))}
      {activeFilters.length > 1 && (
        <Button
          variant="subtle"
          color="red"
          size="compact-xs"
          onClick={onClearAll}
          leftSection={<IconFilterOff size={14} />}
        >
          Clear all
        </Button>
      )}
    </Group>
  );
}
