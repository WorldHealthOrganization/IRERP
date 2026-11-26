import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import ColumnSelector from '@components/Table/ColumnSelector';
import type { ComponentProps } from 'react';
import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const createMockColumn = (id: string, header: string, isVisible = true) => ({
  id,
  getIsVisible: vi.fn(() => isVisible),
  toggleVisibility: vi.fn(),
  columnDef: {
    header,
  },
});

const createMockTable = (columns: any[]) =>
  ({
    getAllLeafColumns: () => columns,
  }) as unknown as ComponentProps<typeof ColumnSelector>['table'];

describe('ColumnSelector', () => {
  let mockColumns: ReturnType<typeof createMockColumn>[];
  let mockTable: ReturnType<typeof createMockTable>;

  beforeEach(() => {
    mockColumns = [
      createMockColumn('name', 'Name'),
      createMockColumn('email', 'Email'),
      createMockColumn('role', 'Role'),
    ];
    mockTable = createMockTable(mockColumns);
  });
  const renderComponent = () =>
    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <ColumnSelector table={mockTable} label="Select Columns" />
        </MantineProvider>
      </TestProvider>,
    );
  it('renders the label correctly', () => {
    renderComponent();
    expect(
      screen.getByRole('button', { name: /select columns/i }),
    ).toBeInTheDocument();
  });

  it('opens dropdown and displays all picked columns', () => {
    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <ColumnSelector
            table={mockTable}
            label="Select Columns"
            pick={['name', 'email']}
          />
        </MantineProvider>
        ,
      </TestProvider>,
    );

    // Click to open dropdown
    fireEvent.click(screen.getByRole('button'));

    // Columns shown in dropdown
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();

    // Column not picked should not be visible
    expect(screen.queryByText('Role')).not.toBeInTheDocument();
  });

  it('toggles column visibility on option click', () => {
    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <ColumnSelector
            table={mockTable}
            label="Select Columns"
            pick={['name', 'email']}
          />
        </MantineProvider>
      </TestProvider>,
    );

    fireEvent.click(screen.getByRole('button')); // open dropdown
    const option = screen.getByText('Name');

    fireEvent.click(option); // click Combobox.Option (triggers toggleVisibility)

    expect(mockColumns[0].toggleVisibility).toHaveBeenCalled();
  });

  it('displays the switch correctly based on visibility', () => {
    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <ColumnSelector
            table={mockTable}
            label="Select Columns"
            pick={['name', 'email']}
          />
        </MantineProvider>
      </TestProvider>,
    );

    fireEvent.click(screen.getByRole('button'));

    const switches = screen.getAllByRole('switch');
    expect(switches.length).toBe(2);

    // All should be checked by default since isVisible = true in mock
    switches.forEach((switchEl) => {
      expect((switchEl as HTMLInputElement).checked).toBe(true);
    });
  });
});
