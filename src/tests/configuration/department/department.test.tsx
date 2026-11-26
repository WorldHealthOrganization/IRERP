import { modals } from '@mantine/modals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, test, vi } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import Department from '@pages/auth/settings/department';
import {
  JSXElementConstructor,
  Key,
  ReactElement,
  ReactNode,
  ReactPortal,
} from 'react';

// Mock the List component to provide test data
vi.mock('@components/List', () => ({
  default: vi.fn(({ columns }) => {
    // Mock data
    const mockData = [
      {
        id: '1',
        name: 'Science Department',
        is_active: true,
      },
      {
        id: '2',
        name: 'Arts Department',
        is_active: false,
      },
    ];

    return (
      <table>
        <thead>
          <tr>
            {columns.map(
              (column: {
                id: Key | null | undefined;
                header:
                  | string
                  | number
                  | boolean
                  | ReactElement<any, string | JSXElementConstructor<any>>
                  | Iterable<ReactNode>
                  | ReactPortal
                  | Iterable<ReactNode>
                  | null
                  | undefined;
              }) => (
                <th key={column.id}>{column.header}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {mockData.map((row, rowIndex) => (
            <tr key={row.id}>
              {columns.map(
                (column: {
                  accessorKey: any;
                  id: any;
                  cell: (arg0: {
                    getValue: () => any;
                    row: {
                      original: {
                        id: string;
                        name: string;
                        is_active: boolean;
                      };
                      index: number;
                    };
                  }) =>
                    | string
                    | number
                    | boolean
                    | ReactElement<any, string | JSXElementConstructor<any>>
                    | Iterable<ReactNode>
                    | ReactPortal
                    | Iterable<ReactNode>
                    | null
                    | undefined;
                }) => {
                  // Create proper cell info structure that TanStack Table expects
                  const cellInfo = {
                    getValue: () =>
                      row[
                        (column.accessorKey || column.id) as keyof typeof row
                      ],
                    row: {
                      original: row,
                      index: rowIndex,
                    },
                  };

                  return (
                    <td key={`${row.id}-${column.id}`}>
                      {column.cell?.(cellInfo)}
                    </td>
                  );
                },
              )}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }),
}));

// Mock mantine modals
vi.mock('@mantine/modals', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...actual,
    modals: {
      open: vi.fn(),
      openContextModal: vi.fn(),
      close: vi.fn(),
    },
  };
});

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('Department Page', () => {
  const renderDepartment = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Department />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders breadcrumb items', async () => {
    renderDepartment();
    expect(await screen.findByText(/Fields Settings/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Departments/i)[0]).toBeInTheDocument();
  });

  test('renders table headers', async () => {
    renderDepartment();
    expect(await screen.findByText(/name/i)).toBeInTheDocument();
    expect(await screen.findByText(/status/i)).toBeInTheDocument();
    expect(await screen.findByText(/actions/i)).toBeInTheDocument();
  });

  test('opens edit modal on clicking Edit Department', async () => {
    renderDepartment();
    const user = userEvent.setup();

    // Wait for and click the first actions button
    const actionButtons = await screen.findAllByTestId(
      'department-actions-button',
    );
    await user.click(actionButtons[0]);

    // Click the edit menu item
    const editItem = await screen.findByTestId('edit-department-menu-item');
    await user.click(editItem);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'add-department',
        children: expect.anything(),
      }),
    );
  });

  test('opens delete modal on clicking Remove Department', async () => {
    renderDepartment();
    const user = userEvent.setup();

    const actionButtons = await screen.findAllByTestId(
      'department-actions-button',
    );
    await user.click(actionButtons[0]);

    const deleteItem = await screen.findByTestId('delete-department-menu-item');
    await user.click(deleteItem);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'delete',
      }),
    );
  });

  test('opens status modal on clicking Activate/Deactivate', async () => {
    renderDepartment();
    const user = userEvent.setup();

    const actionButtons = await screen.findAllByTestId(
      'department-actions-button',
    );
    await user.click(actionButtons[0]);

    const statusItem = await screen.findByTestId('status-department-menu-item');
    await user.click(statusItem);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'status',
      }),
    );
  });
});
