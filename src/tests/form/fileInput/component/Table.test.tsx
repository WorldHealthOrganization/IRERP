import { TestProvider } from '@/tests/component/TestProvider';
import Table from '@components/Table';
import { ColumnDef } from '@tanstack/react-table';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
// Mock components and assets

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
vi.mock('@assets/no-data.png', () => 'no-data.png');
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));
vi.mock('@components/Loader/tableSkeleton', () => ({
  default: () => <div data-testid="table-skeleton" />,
}));
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'Test IRC' },
  }),
}));

// Sample test data
type TestData = {
  id: number;
  name: string;
  age: number;
};

const testColumns: ColumnDef<TestData>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
  },
  {
    accessorKey: 'name',
    header: 'Name',
    meta: {
      filterKey: 'name',
      filterVariant: 'text',
    },
  },
  {
    accessorKey: 'age',
    header: 'Age',
    meta: {
      filterKey: 'age',
      filterVariant: 'number',
    },
  },
];

const testData: TestData[] = [
  { id: 1, name: 'Alice', age: 30 },
  { id: 2, name: 'Bob', age: 25 },
  { id: 3, name: 'Charlie', age: 35 },
];

describe('Table Component', () => {
  // Basic rendering tests
  describe('Basic Rendering', () => {
    test('renders table header data', () => {
      render(
        <TestProvider>
          <Table data={testData} columns={testColumns} />
        </TestProvider>,
      );

      // Check headers
      expect(screen.getByText('ID')).toBeInTheDocument();
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Age')).toBeInTheDocument();
    });
    test('renders table row data', () => {
      render(
        <TestProvider>
          <Table data={testData} columns={testColumns} />
        </TestProvider>,
      );

      // Check data rows
      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
      expect(screen.getByText('Charlie')).toBeInTheDocument();
    });

    test('shows loading state', () => {
      render(
        <TestProvider>
          <Table data={testData} columns={testColumns} loading={true} />
        </TestProvider>,
      );
      expect(screen.getByTestId('table-skeleton')).toBeInTheDocument();
    });

    test('shows no data state wtesth default UI', () => {
      render(
        <TestProvider>
          <Table data={[]} columns={testColumns} />
        </TestProvider>,
      );

      expect(
        screen.getByText('Please try different search terms.'),
      ).toBeInTheDocument();
      expect(screen.getByRole('img')).toHaveAttribute(
        'src',
        '/src/assets/no-data.png',
      );
    });

    test('shows custom no data state when provided', () => {
      const customNoData = (
        <div data-testid="custom-no-data">No records found</div>
      );
      render(
        <TestProvider>
          <Table data={[]} columns={testColumns} noData={customNoData} />
        </TestProvider>,
      );

      expect(screen.getByTestId('custom-no-data')).toBeInTheDocument();
      expect(screen.queryByText('noDataTable.ttestle')).not.toBeInTheDocument();
    });
  });

  // Filtering tests
  describe('Filtering', () => {
    test('displays filter inputs for columns wtesth filter metadata', () => {
      const filters = { name: '', age: '' } as unknown as Partial<TestData>;
      const onFilterChange = vi.fn();

      render(
        <TestProvider>
          <Table
            data={testData}
            columns={testColumns}
            filters={filters}
            onFilterChange={onFilterChange}
          />
        </TestProvider>,
      );

      expect(screen.getAllByPlaceholderText('Search...')).toHaveLength(2);
    });

    test('calls onFilterChange when filter input changes', () => {
      const filters = { name: '', age: '' } as unknown as Partial<TestData>;
      const onFilterChange = vi.fn();

      render(
        <TestProvider>
          <Table
            data={testData}
            columns={testColumns}
            filters={filters}
            onFilterChange={onFilterChange}
          />
        </TestProvider>,
      );

      const nameFilter = screen.getAllByPlaceholderText('Search...')[0];
      fireEvent.change(nameFilter, { target: { value: 'Alice' } });
    });
  });

  // Header controls tests
  describe('Header Controls', () => {
    test('displays header controls when provided', () => {
      const headerControls = (
        <button data-testid="header-control">Action</button>
      );

      render(
        <TestProvider>
          <Table
            data={testData}
            columns={testColumns}
            headerControls={headerControls}
          />
        </TestProvider>,
      );

      expect(screen.getByTestId('header-control')).toBeInTheDocument();
    });

    test('displays period selector when provided', () => {
      const periodSelector = <div data-testid="period-selector">Period</div>;

      render(
        <TestProvider>
          <Table
            data={testData}
            columns={testColumns}
            periodSelector={periodSelector}
          />
        </TestProvider>,
      );

      expect(screen.getByTestId('period-selector')).toBeInTheDocument();
    });

    test('displays role selector when provided', () => {
      const roleSelector = <div data-testid="role-selector">Role</div>;

      render(
        <TestProvider>
          <Table
            data={testData}
            columns={testColumns}
            roleSelector={roleSelector}
          />
        </TestProvider>,
      );

      expect(screen.getByTestId('role-selector')).toBeInTheDocument();
    });
  });

  // Custom row props tests
  describe('Custom Row Props', () => {
    test('applies custom row props', () => {
      const rowProps = vi.fn().mockReturnValue({ 'data-testid': 'custom-row' });

      render(
        <TestProvider>
          <Table data={testData} columns={testColumns} rowProps={rowProps} />,
        </TestProvider>,
      );

      expect(screen.getAllByTestId('custom-row')).toHaveLength(testData.length);
      expect(rowProps).toHaveBeenCalledTimes(testData.length);
    });
  });
});
