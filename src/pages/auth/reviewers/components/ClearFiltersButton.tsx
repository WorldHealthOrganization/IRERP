import { Button } from '@mantine/core';
import { IconFilterOff } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';

// Paging is not a filter
const IGNORED = ['offset', 'limit'];

/**
 * Clear all filters of the page (same look as Reports & Analytics), keeping
 * the given URL params (e.g. the IRC or the selected tab). Hidden when no
 * filter is set.
 */
export default function ClearFiltersButton({ keep = [] }: { keep?: string[] }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const hasFilters = Array.from(searchParams.keys()).some(
    (key) => !keep.includes(key) && !IGNORED.includes(key),
  );
  if (!hasFilters) return null;

  const clear = () => {
    const kept = new URLSearchParams();
    keep.forEach((key) => {
      const value = searchParams.get(key);
      if (value) kept.set(key, value);
    });
    setSearchParams(kept);
  };

  return (
    <Button
      onClick={clear}
      variant="light"
      bg="red.1"
      color="red.7"
      fz="caption_l"
      size="compact-sm"
      leftSection={<IconFilterOff size={16} />}
      data-testid="clear-filters"
    >
      Clear Filters
    </Button>
  );
}
