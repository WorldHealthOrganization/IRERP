import List from '@components/List';
import NoData from '@components/Table/NoData';
import { ColumnDef, Table } from '@tanstack/react-table';

interface ProtocolsTableProps<T> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- TanStack's own ColumnDef default
  columns: ColumnDef<T, any>[];
  visibilityState: Record<string, boolean>;
  onColumnVisibilityChange: (updater: unknown) => void;
  onTableReady: (table: Table<unknown>) => void;
  onRefetchReady: (refetch: () => void) => void;
}

export default function ProtocolsTable<T>({
  columns,
  visibilityState,
  onColumnVisibilityChange,
  onTableReady,
  onRefetchReady,
}: ProtocolsTableProps<T>) {
  return (
    <List<T>
      url="/protocols/about/reports-table"
      queryOptions={{
        staleTime: 5 * 60 * 1000,
      }}
      noData={<NoData notFoundMessage="No matching protocols found.." />}
      columns={columns}
      columnVisibility={{
        state: visibilityState,
        // @ts-expect-error - fix later
        onColumnVisibilityChange,
      }}
      onTableReady={(table) => onTableReady(table as Table<unknown>)}
      onRefetchReady={onRefetchReady}
    />
  );
}
