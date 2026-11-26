import { Filters } from '@/interface/table';
import { useShallowEffect } from '@mantine/hooks';
import { clearObject } from '@utils/objectUtils';
import queryGenerator from '@utils/queryGenerator';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface IUseFilterOptions<T> {
  defaultQuery?: Partial<T>;
  noPagination?: boolean;
}

interface IUseFilterResult<T> {
  filters: Filters<T>;
  setFilters: (query: Partial<Filters<T>>) => void;
  resetFilters: () => void;
  pageIndex: number;
  pageSize: number;
}

/**
 * Custom hook for managing URL-based filters with pagination support
 *
 * @template T - The type of filter values
 * @param options - Configuration options for the filter hook
 * @param options.defaultQuery - Default filter values to apply on mount
 * @param options.noPagination - If true, disables pagination-related logic
 *
 * @returns An object containing:
 * - filters: Current filter values from URL params
 * - setFilters: Function to update filters (updates URL)
 * - resetFilters: Function to reset to default filters
 * - pageIndex: Current page index (0-based)
 * - pageSize: Number of items per page
 *
 * @example
 * ```tsx
 * const { filters, setFilters, resetFilters, pageIndex, pageSize } = useFilter({
 *   defaultQuery: { status: 'active', limit: 20 },
 * });
 * ```
 */
export default function useFilter<T>({
  defaultQuery = {},
  noPagination = false,
}: IUseFilterOptions<T> = {}): IUseFilterResult<T> {
  const [searchParams, setSearchParams] = useSearchParams();

  // Parse URL search params into filter object
  const filters = useMemo(() => {
    const entries = Array.from(searchParams.entries()) as [string, string][];
    return Object.fromEntries(entries) as Filters<T>;
  }, [searchParams]);

  // Calculate page size from filters (default: 20)
  const pageSize = useMemo(() => Number(filters.limit) || 20, [filters.limit]);

  // Calculate current page index from offset and page size
  const pageIndex = useMemo(
    () => Math.floor(Number(filters.offset || 0) / pageSize),
    [filters.offset, pageSize],
  );

  /**
   * Helper function to check if a value is empty
   */
  const isEmptyValue = useCallback(
    (value: unknown): boolean =>
      value === null || value === undefined || value === '',
    [],
  );

  /**
   * Transforms special keys (pageIndex, pageSize) to URL param format (offset, limit)
   */
  const transformParamKey = useCallback(
    (key: string, value: unknown): [string, string] | null => {
      if (isEmptyValue(value)) return null;

      switch (key) {
        case 'pageIndex':
          return ['offset', ((value as number) * pageSize).toString()];
        case 'pageSize':
          return ['limit', String(value)];
        default:
          return [key, String(value)];
      }
    },
    [pageSize, isEmptyValue],
  );

  /**
   * Updates filters in URL search params
   * Merges new query with existing params and handles pagination reset
   */
  const setFilters = useCallback(
    (query: Partial<Filters<T>>) => {
      const currentParams = Object.fromEntries(searchParams.entries());

      // Merge current params with new query
      const nextQuery: Partial<Filters<T>> = {
        ...currentParams,
        ...query,
        // Reset to first page unless pagination is disabled or pageIndex is explicitly set
        ...(!noPagination && { pageIndex: query.pageIndex ?? 0 }),
      };

      // Remove empty values
      const updatedParams = clearObject(nextQuery, {
        removeEmptyArray: true,
      });

      // Build new URLSearchParams
      const newSearchParams = new URLSearchParams();

      for (const [key, value] of Object.entries(updatedParams)) {
        const transformed = transformParamKey(key, value);
        if (transformed) {
          const [paramKey, paramValue] = transformed;
          newSearchParams.set(paramKey, paramValue);
        }
      }

      setSearchParams(newSearchParams, { replace: true });
    },
    [searchParams, noPagination, transformParamKey, setSearchParams],
  );

  /**
   * Resets filters to default query values
   * If defaultQuery is empty, clears all URL params
   */
  const resetFilters = useCallback(() => {
    // If defaultQuery is empty, clear all params
    if (Object.keys(defaultQuery).length === 0) {
      setSearchParams(new URLSearchParams(), { replace: true });
      return;
    }

    // Otherwise, set to default query values
    const queryString = queryGenerator<Filters<T>>(defaultQuery as Filters<T>);
    setSearchParams(queryString, { replace: true });
  }, [defaultQuery, setSearchParams]);

  /**
   * Initialize URL params with default query on mount
   * Only runs if defaultQuery has values
   */
  useShallowEffect(() => {
    if (Object.keys(defaultQuery).length === 0) return;

    setSearchParams(
      (prev) => {
        const updated = new URLSearchParams(prev);

        for (const [key, value] of Object.entries(defaultQuery)) {
          const transformed = transformParamKey(key, value);

          if (transformed) {
            const [paramKey, paramValue] = transformed;

            // Only set default if param is not already present in URL
            if (!updated.has(paramKey)) {
              updated.set(paramKey, paramValue);
            }
          }
        }

        return updated;
      },
      { replace: true },
    );
  }, [defaultQuery]);

  return {
    filters,
    setFilters,
    resetFilters,
    pageIndex,
    pageSize,
  };
}
