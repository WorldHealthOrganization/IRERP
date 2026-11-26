import DynamicNotificationTable from '@pages/auth/settings/platformConfig/components/dynamic-notification/components/DynamicNotificationTable';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Mock navigate function before imports are evaluated
const navigateMock = vi.fn();

// Safe mocking for named ESM exports
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

// Mock List component to simulate rendering columns and row
vi.mock('@components/List', () => ({
  __esModule: true,
  default: ({ title, columns }: any) => {
    // simulate full row data
    const row = {
      index: 0,
      original: { id: 1, label: 'User Invite', is_email: true },
    };
    const table = {
      getState: () => ({ pagination: { pageIndex: 0, pageSize: 20 } }),
    };

    return (
      <div>
        <h1>{title}</h1>
        <table>
          <thead>
            <tr>
              {columns.map((col: any) => (
                <th key={col.id}>{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {columns.map((col: any) => (
                <td key={col.id}>
                  {col.id === 'action'
                    ? // 🔥 call the actual cell function and extract its JSX
                      React.cloneElement(
                        col.cell({ row, table }) as JSX.Element,
                        {
                          'aria-label': 'edit-button',
                        },
                      )
                    : (col.cell?.({
                        row,
                        table,
                        getValue: () => row.original.label,
                      }) ?? null)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    );
  },
}));

describe('DynamicNotificationTable', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <DynamicNotificationTable />
        </MemoryRouter>
      </TestProvider>,
    );

  test('renders table title and headers', () => {
    renderComponent();

    expect(
      screen.getByRole('heading', { name: /Notification Settings/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('S.N')).toBeInTheDocument();
    expect(screen.getByText('Notification Name')).toBeInTheDocument();
    expect(screen.getByText('Is Email')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  test('renders mock row data', () => {
    renderComponent();

    expect(screen.getByText('1')).toBeInTheDocument(); // S.N
    expect(screen.getByText('User Invite')).toBeInTheDocument(); // Label
    expect(screen.getByText('Yes')).toBeInTheDocument(); // is_email badge
  });

  test('calls navigate on edit button click', () => {
    renderComponent();

    const editButton = screen.getByLabelText('edit-button');
    fireEvent.click(editButton);

    expect(navigateMock).toHaveBeenCalledWith(
      '/auth/platform-settings/dynamic-notification/1',
    );
  });
});
