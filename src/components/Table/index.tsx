import NoData from '@/assets/no-data.png';
import { Filters } from '@/interface/table';
import TableSkeleton from '@components/Loader/tableSkeleton';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import {
  Container,
  Divider,
  Group,
  Image,
  Table as MantineTable,
  Paper,
  Stack,
  TableProps,
  TableTrProps,
  Text,
  ThemeIcon,
} from '@mantine/core';
import {
  IconCaretDownFilled,
  IconCaretUpDownFilled,
  IconCaretUpFilled,
} from '@tabler/icons-react';
import {
  Column,
  ColumnMeta,
  flexRender,
  getCoreRowModel,
  OnChangeFn,
  PaginationOptions,
  PaginationState,
  Row,
  SortingState,
  TableOptions,
  TableState,
  useReactTable,
} from '@tanstack/react-table';
import { omit } from '@utils/objectUtils';
import spreadOnCondition from '@utils/spreadOnCondition';
import React, { ReactNode } from 'react';
import ColumnSelector, { ColumnSelectorProps } from './ColumnSelector';
import { DebouncedInput } from './DebouncedInput';
import Pagination from './Pagination';

type Props<T> = {
  noData?: ReactNode;
  data: T[];
  columns: TableOptions<T>['columns'];
  pagination?: { state: PaginationState } & Pick<
    PaginationOptions,
    'onPaginationChange' | 'rowCount'
  >;
  filters?: Filters<T>;
  headerControls?: React.ReactNode;
  roleSelector?: React.ReactNode;
  periodSelector?: React.ReactNode;
  onFilterChange?: (dataFilters: Partial<T>) => void;
  sorting?: {
    state: SortingState;
    onSortingChange?: OnChangeFn<SortingState>;
  };
  loading?: boolean;
  columnVisibility?: {
    state?: Record<string, boolean>;
    onColumnVisibilityChange?: React.Dispatch<
      React.SetStateAction<Record<string, boolean>>
    >;
  };
  columnSelector?: Omit<ColumnSelectorProps<T>, 'table'>;
  rowProps?: (row: Row<T>) => TableTrProps;
  columnOrder?: string[];
  onTableReady?: (table: unknown) => void;
} & TableProps;

type CustomColumnMeta<T> = ColumnMeta<T, unknown> & {
  filterKey?: keyof T;
  filterVariant?: 'number' | 'text';
  /**
   * Opt-in: keep the column fixed on the left while the table scrolls
   * sideways. `left` is the width of the sticky columns before it; give
   * `width` so the next sticky column knows where to start.
   */
  sticky?: { left: number; width?: number };
};

const stickyStyle = (
  sticky: CustomColumnMeta<unknown>['sticky'],
  background: string,
): React.CSSProperties | undefined =>
  sticky && {
    position: 'sticky',
    left: sticky.left,
    zIndex: 1,
    background,
    ...(sticky.width && {
      width: sticky.width,
      minWidth: sticky.width,
      maxWidth: sticky.width,
    }),
  };

export default function Table<T>({
  noData,
  data,
  headerControls,
  columns,
  pagination,
  filters,
  onFilterChange,
  sorting,
  loading = false,
  columnVisibility,
  columnSelector,
  rowProps,
  periodSelector,
  roleSelector,
  onTableReady,
  ...rest
}: Props<T>) {
  const table = useReactTable({
    data,
    columns,
    state: {
      ...spreadOnCondition(!!pagination, {
        pagination: pagination?.state,
      }),
      ...spreadOnCondition(!!sorting, {
        sorting: sorting?.state,
      }),
      ...spreadOnCondition(!!columnVisibility, {
        columnVisibility: columnVisibility?.state,
      }),
      ...spreadOnCondition(!!rest?.columnOrder, {
        columnOrder: rest?.columnOrder,
      }),
    } as Partial<TableState>,
    ...spreadOnCondition(!!pagination, {
      ...omit(pagination || {}, ['state']),
      manualPagination: true,
    }),
    ...spreadOnCondition(!!sorting, {
      ...omit(sorting || {}, ['state']),
      manualSorting: true,
    }),
    ...spreadOnCondition(!!columnVisibility, {
      onColumnVisibilityChange: columnVisibility?.onColumnVisibilityChange,
    }),
    manualFiltering: true,
    getCoreRowModel: getCoreRowModel(),
  });

  // Always call onTableReady to keep the table instance updated
  React.useEffect(() => {
    if (onTableReady) {
      onTableReady(table);
    }
  }, [table, onTableReady]);

  const { settings } = usePlatformSettings();

  return (
    <Stack w="100%">
      <Group justify="space-between">
        <Group>
          {headerControls}
          {periodSelector}
          {roleSelector}
        </Group>
        {columnSelector && <ColumnSelector table={table} {...columnSelector} />}
      </Group>
      <Paper
        // component={ScrollAreaAutosize}
        withBorder
        radius="md"
        style={{ borderColor: 'gray.2' }}
      >
        <Container fluid p={0} className="overflow-x-auto">
          <MantineTable.ScrollContainer minWidth="max-content">
            <MantineTable
              w="100%"
              withTableBorder={false}
              highlightOnHover
              {...rest}
            >
              <MantineTable.Thead bg="gray.0">
                {table.getHeaderGroups().map((headerGroup) => (
                  <MantineTable.Tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      const fieldMeta = header.column.columnDef
                        .meta as CustomColumnMeta<T>;
                      const isSortable =
                        header.column.columnDef.enableSorting === true;
                      const isSorted = header.column.getIsSorted();
                      const toggleSorting =
                        header.column.getToggleSortingHandler();

                      return (
                        <MantineTable.Th
                          key={header.id}
                          colSpan={header.colSpan}
                          fw={500}
                          ta={'center'}
                          fz="caption_m"
                          c="dimmed"
                          style={stickyStyle(
                            fieldMeta?.sticky,
                            'var(--mantine-color-gray-0)',
                          )}
                        >
                          {header.isPlaceholder ? null : (
                            <>
                              <Group
                                wrap="nowrap"
                                className={
                                  isSortable ? 'cursor-pointer select-none' : ''
                                }
                                onClick={(e) => {
                                  if (isSortable && toggleSorting) {
                                    toggleSorting(e);
                                  }
                                }}
                              >
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                                {!!sorting && isSortable && (
                                  <>
                                    {{
                                      asc: (
                                        <ThemeIcon
                                          size="xs"
                                          variant="transparent"
                                          c="dimmed"
                                        >
                                          <IconCaretUpFilled size={14} />
                                        </ThemeIcon>
                                      ),
                                      desc: (
                                        <ThemeIcon
                                          size="xs"
                                          variant="transparent"
                                          c="dimmed"
                                        >
                                          <IconCaretDownFilled size={14} />
                                        </ThemeIcon>
                                      ),
                                      false: (
                                        <ThemeIcon
                                          size="xs"
                                          variant="transparent"
                                          c="dimmed"
                                        >
                                          <IconCaretUpDownFilled size={14} />
                                        </ThemeIcon>
                                      ),
                                    }[isSorted as string] ?? (
                                      <ThemeIcon
                                        size="xs"
                                        variant="transparent"
                                        c="dimmed"
                                      >
                                        <IconCaretUpDownFilled size={14} />
                                      </ThemeIcon>
                                    )}
                                  </>
                                )}
                              </Group>
                              {header.column.getCanFilter() &&
                              fieldMeta?.filterKey !== undefined ? (
                                <DebouncedInput
                                  onChange={(value) => {
                                    onFilterChange?.({
                                      [fieldMeta.filterKey as keyof T]: value,
                                    } as Partial<T>);
                                  }}
                                  placeholder="Search..."
                                  type={
                                    fieldMeta.filterVariant === 'number'
                                      ? 'number'
                                      : 'text'
                                  }
                                  value={
                                    (filters?.[
                                      fieldMeta.filterKey
                                    ] as string) ?? ''
                                  }
                                />
                              ) : null}
                            </>
                          )}
                        </MantineTable.Th>
                      );
                    })}
                  </MantineTable.Tr>
                ))}
              </MantineTable.Thead>
              <MantineTable.Tbody>
                {loading ? (
                  <MantineTable.Tr>
                    <MantineTable.Td colSpan={columns.length}>
                      <TableSkeleton columns={columns as Column<undefined>[]} />
                    </MantineTable.Td>
                  </MantineTable.Tr>
                ) : table.getRowModel().rows.length === 0 ? (
                  <MantineTable.Tr>
                    <MantineTable.Td colSpan={columns.length}>
                      <Stack
                        justify="center"
                        align="center"
                        py="xl"
                        gap={0}
                        h={{
                          base: 200,
                          md: 300,
                          lg: 400,
                        }}
                      >
                        {noData}
                        {!noData && (
                          <>
                            <Image
                              w={{ base: 100, md: 150, lg: 200 }}
                              src={NoData}
                              alt="No Data"
                            />
                            <Text size="body_l" fw={500} lh="body_l">
                              <Translation
                                tkey="noDataTable.title"
                                options={{
                                  IRC: settings?.erc_name,
                                }}
                              />
                            </Text>
                            <Text size="body_s" c="dimmed" lh="body_s">
                              Please try different search terms.
                            </Text>
                            <Text
                              size="caption_l"
                              c="dimmed"
                              fw={500}
                              lh="caption_l"
                            >
                              <Translation
                                tkey="noDataTable.desc"
                                options={{
                                  IRC: settings?.erc_name,
                                }}
                              />
                            </Text>
                          </>
                        )}
                      </Stack>
                    </MantineTable.Td>
                  </MantineTable.Tr>
                ) : (
                  table.getRowModel().rows.map((row) => {
                    return (
                      <MantineTable.Tr key={row.id} {...rowProps?.(row)}>
                        {row.getVisibleCells().map((cell) => {
                          return (
                            <MantineTable.Td
                              key={cell.id}
                              style={stickyStyle(
                                (
                                  cell.column.columnDef
                                    .meta as CustomColumnMeta<T>
                                )?.sticky,
                                'var(--mantine-color-white)',
                              )}
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext(),
                              )}
                            </MantineTable.Td>
                          );
                        })}
                      </MantineTable.Tr>
                    );
                  })
                )}
              </MantineTable.Tbody>
            </MantineTable>
          </MantineTable.ScrollContainer>
        </Container>
        {!!pagination && table.getPageCount() > 1 && (
          <>
            <Divider />
            <Pagination
              totalPages={table.getPageCount()}
              activePage={table.getState().pagination.pageIndex}
              setPage={table.setPageIndex}
              nextPage={table.nextPage}
              prevPage={table.previousPage}
              getCanNextPage={table.getCanNextPage}
              getCanPrevPage={table.getCanPreviousPage}
            />
          </>
        )}
      </Paper>
    </Stack>
  );
}
