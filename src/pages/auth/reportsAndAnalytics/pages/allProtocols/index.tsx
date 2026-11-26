import useFilter from '@hooks/useFilter';
import { Drawer, Group, Stack } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Table } from '@tanstack/react-table';
import { SetStateAction, useCallback, useMemo, useRef, useState } from 'react';
import ActiveFiltersBar from '../../components/ActiveFiltersBar';
import Filters from '../../components/filter';
import { allProtocolsFilters } from '../../data/reports';
import { getActiveFilterCount } from '../../data/filterLabels';
import ActionButtons from './components/ActionButtons';
import PageHeader from './components/PageHeader';
import ProtocolsTable from './components/ProtocolsTable';
import SearchBar from './components/SearchBar';
import {
  columnSelector,
  columnVisibility,
  createMasterTableColumns,
} from './utils';

export default function AllProtocolsReport() {
  const columns = createMasterTableColumns();
  const [manualVisibility, setManualVisibility] = useState(columnVisibility);
  const [filterOpen, { open: openFilters, close: closeFilters }] =
    useDisclosure(false);
  const tableInstanceRef = useRef<Table<unknown> | null>(null);
  const refetchRef = useRef<(() => void) | null>(null);

  // Memoize defaultQuery to prevent infinite loops
  const defaultQuery = useMemo(() => allProtocolsFilters, []);

  const { filters, setFilters } = useFilter({
    defaultQuery,
  });

  const activeFilterCount = useMemo(
    () =>
      getActiveFilterCount(
        filters as Record<string, unknown>,
        allProtocolsFilters as Record<string, unknown>,
      ),
    [filters],
  );

  const handleRemoveFilter = useCallback(
    (key: string) => {
      setFilters({
        ...filters,
        [key]:
          allProtocolsFilters[key as keyof typeof allProtocolsFilters] ?? '',
      });
    },
    [filters, setFilters],
  );

  const handleClearAllFilters = useCallback(() => {
    const cleared: Record<string, unknown> = {};
    for (const key of Object.keys(allProtocolsFilters)) {
      cleared[key] =
        allProtocolsFilters[key as keyof typeof allProtocolsFilters];
    }
    cleared.query = filters?.query;
    setFilters(cleared);
  }, [setFilters, filters]);

  const dateType = filters?.date_type as string | undefined;

  const activeDateCol = useMemo(() => {
    if (!dateType || dateType === 'submission_date') return '';
    const colMap: Record<string, string> = {
      approval_date: 'approvalDateCol',
      rejected_date: 'rejectedDateCol',
      withdrawn_date: 'withdrawnDateCol',
      completed_date: 'completedDateCol',
    };
    return colMap[dateType] || '';
  }, [dateType]);

  const visibilityState = useMemo(() => {
    const base: Record<string, boolean> = {
      ...manualVisibility,
      submissionDateCol: true,
    };
    if (activeDateCol) {
      base[activeDateCol] = true;
    }
    return base;
  }, [manualVisibility, activeDateCol]);

  // Handle search change
  const handleSearchChange = useCallback((query: string) => {
    setFilters({ ...filters, query });
  }, []);

  // Custom visibility change handler
  // TanStack's updater (a value or a function of the old state) has the same
  // shape as React's SetStateAction
  const handleColumnVisibilityChange = useCallback((updater: unknown) => {
    setManualVisibility(updater as SetStateAction<typeof manualVisibility>);
  }, []);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    if (refetchRef.current) {
      refetchRef.current();
    }
  }, []);

  // Handle table ready
  const handleTableReady = useCallback((table: Table<unknown>) => {
    tableInstanceRef.current = table;
  }, []);

  // Handle refetch ready
  const handleRefetchReady = useCallback((refetch: () => void) => {
    refetchRef.current = refetch;
  }, []);

  return (
    <Stack gap="md">
      {/* Header Section */}
      <PageHeader />

      {/* Search and Action Bar */}
      <Group gap="sm" wrap="nowrap">
        <SearchBar onSearchChange={handleSearchChange} />
        <ActionButtons
          onFiltersClick={openFilters}
          onRefresh={handleRefresh}
          tableInstance={tableInstanceRef.current}
          columnSelector={columnSelector}
          activeFilterCount={activeFilterCount}
        />
      </Group>

      {/* Active Filters */}
      <ActiveFiltersBar
        filters={filters as Record<string, unknown>}
        defaultFilters={allProtocolsFilters as Record<string, unknown>}
        onRemoveFilter={handleRemoveFilter}
        onClearAll={handleClearAllFilters}
      />

      {/* Data Table */}
      <ProtocolsTable
        columns={columns}
        visibilityState={visibilityState}
        onColumnVisibilityChange={handleColumnVisibilityChange}
        onTableReady={handleTableReady}
        onRefetchReady={handleRefetchReady}
      />

      <Drawer
        opened={filterOpen}
        onClose={closeFilters}
        position="right"
        withCloseButton={false}
        size="sm"
      >
        <Filters closeDrawer={closeFilters} />
      </Drawer>
    </Stack>
  );
}
