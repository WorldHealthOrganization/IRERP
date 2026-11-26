import List from '@components/List';
import NoData from '@components/Table/NoData';
import { TableOptions } from '@tanstack/react-table';

export interface ProtocolTableProps<T> {
  getUrl: string;
  columns: TableOptions<T>['columns'];
  noData?: React.ReactNode;
  listHeader?: React.ReactElement;
  queryOptions?: React.ComponentProps<typeof List<T>>['queryOptions'];
  columnOrder?: string[];
}

export default function ProtocolTable<T extends Record<string, unknown>>({
  columns,
  getUrl,
  noData,
  listHeader,
  queryOptions,
  columnOrder,
}: ProtocolTableProps<T>) {
  return (
    <List<T>
      noData={
        noData ?? (
          <NoData
            notFoundMessage="No protocols have been created yet!"
            subDesc=""
          />
        )
      }
      url={getUrl}
      columns={columns}
      listHeader={listHeader}
      columnOrder={columnOrder}
      queryOptions={queryOptions}
    />
  );
}
