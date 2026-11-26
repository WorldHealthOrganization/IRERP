import { IListReponse } from '@/interface/api.interface';
import { Filters, SortParams } from '@/interface/table';
import Table from '@components/Table';
import { ColumnSelectorProps } from '@components/Table/ColumnSelector';
import useFetch, { FetchOptions } from '@hooks/useFetch';
import useFilter, { IUseFilterOptions } from '@hooks/useFilter';
import {
  Container,
  ContainerProps,
  Flex,
  Group,
  Stack,
  TableTrProps,
  Title,
} from '@mantine/core';
import {
  PaginationState,
  Row,
  SortingState,
  TableOptions,
  Updater,
} from '@tanstack/react-table';
import spreadOnCondition from '@utils/spreadOnCondition';
import { sortByToState, stateToSortBy } from '@utils/tableSortMapper';
import React, { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';

type TListFilters = Record<string, unknown> &
  PaginationState &
  SortParams & { offset?: number; limit?: number };

interface ListProps<T> {
  noData?: ReactNode;
  title?: string | ReactNode;
  columns: TableOptions<T>['columns'];
  url: string;
  queryOptions?: FetchOptions<'get', IListReponse<T>, IListReponse<T>> & {
    noAuth?: boolean;
    enabled?: boolean;
  };
  headerBtns?: React.ReactNode[];
  listHeader?: React.ReactElement;
  containerProps?: ContainerProps;
  hidePagination?: boolean;
  hideSorting?: boolean;
  // Filters are URL query params, not row fields
  filterOptions?: IUseFilterOptions<TListFilters>;
  columnSelector?: Omit<ColumnSelectorProps<T>, 'table'>;
  headerControls?: React.ReactNode;
  roleSelector?: React.ReactNode;
  periodSelector?: React.ReactNode;
  columnVisibility?: {
    state?: Record<string, boolean>;
    onColumnVisibilityChange?: React.SetStateAction<Record<string, boolean>>;
  };
  rowProps?: (row: Row<T>) => TableTrProps;
  columnOrder?: string[];
  onTableReady?: (table: unknown) => void;
  onRefetchReady?: (refetch: () => void) => void;
}

export default function List<T = Record<string, unknown>>({
  noData,
  title,
  columns,
  url,
  queryOptions,
  headerBtns = [],
  listHeader,
  containerProps,
  hidePagination = false,
  hideSorting = false,
  filterOptions = {},
  roleSelector,
  columnSelector,
  headerControls,
  periodSelector,
  columnVisibility,
  rowProps,
  columnOrder,
  onTableReady,
  onRefetchReady,
}: ListProps<T>) {
  const [searchParams] = useSearchParams();

  const fetchedData = useFetch<'get', IListReponse<T>>(
    url,
    'get',
    queryOptions as FetchOptions<'get', IListReponse<T>, IListReponse<T>> & {
      noAuth?: boolean;
      enabled?: boolean;
    },
    searchParams.toString(),
  );

  // Expose refetch function to parent
  React.useEffect(() => {
    if (onRefetchReady && fetchedData.refetch) {
      onRefetchReady(() => fetchedData.refetch());
    }
  }, [onRefetchReady, fetchedData.refetch]);

  const {
    filters: { offset = 0, limit = 20, ...filters },
    setFilters,
  } = useFilter<TListFilters>(filterOptions);

  const sortingState = sortByToState(filters.sort_by, filters.order);

  const paginationState = {
    pageIndex: Math.floor(offset / limit) ?? __DEFAULT_PAGE_INDEX__,
    pageSize: limit ?? __DEFAULT_PAGE_SIZE__,
  };

  return (
    <Container w="100%" fluid {...containerProps}>
      <Flex justify="space-between" align="center" mb="lg">
        {typeof title === 'string' ? <Title order={6}>{title}</Title> : title}
        <Group>{headerBtns}</Group>
      </Flex>
      {listHeader && <Stack>{listHeader}</Stack>}
      <Table<T>
        noData={noData}
        data={(fetchedData.data as IListReponse<T>)?.data?.results || []}
        columns={columns}
        columnSelector={columnSelector}
        headerControls={headerControls}
        roleSelector={roleSelector}
        periodSelector={periodSelector}
        // @ts-expect-error - fix later
        columnVisibility={columnVisibility}
        onTableReady={onTableReady}
        {...spreadOnCondition(!hidePagination, {
          pagination: {
            state: paginationState,
            onPaginationChange: (
              pagination: PaginationState | Updater<PaginationState>,
            ) => {
              setFilters(
                (typeof pagination === 'function'
                  ? pagination(paginationState)
                  : pagination) as Partial<Filters<T>>,
              );
            },
            rowCount: (fetchedData.data as IListReponse<T>)?.data?.count
              ? (fetchedData.data as IListReponse<T>)?.data?.count
              : 0,
          },
        })}
        {...spreadOnCondition(!hideSorting, {
          sorting: {
            state: sortingState,
            onSortingChange: (
              updaterOrValue: SortingState | Updater<SortingState>,
            ) => {
              const newSortingState =
                typeof updaterOrValue === 'function'
                  ? updaterOrValue(sortingState)
                  : updaterOrValue;
              const updatedFilters = stateToSortBy(newSortingState);
              setFilters({
                ...filters,
                ...updatedFilters,
              } as Partial<Filters<T>>);
            },
          },
        })}
        filters={{ ...filters, offset, limit } as Filters<T>}
        onFilterChange={(query) => setFilters(query as Filters<T>)}
        loading={
          fetchedData.isLoading ||
          fetchedData.isFetching ||
          fetchedData.isRefetching
        }
        rowProps={rowProps}
        columnOrder={columnOrder}
      />
    </Container>
  );
}
