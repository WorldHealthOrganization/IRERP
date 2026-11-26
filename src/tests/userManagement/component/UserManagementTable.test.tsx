import { TestProvider } from '@/tests/component/TestProvider';
import UserManagementTable from '@pages/auth/settings/userManagement/components/userManagementTable';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, it, vi } from 'vitest';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// ─── Mock Components ────────────────────────────────────────
vi.mock('./userManagementHeader', () => ({
  default: () => <div data-testid="header">Header</div>,
}));

vi.mock('./userManagementFilter', () => ({
  default: ({ open }: { open: () => void }) => (
    <button onClick={open} data-testid="filter-button">
      Open Filters
    </button>
  ),
}));

vi.mock('./userManagementFilterModal', () => ({
  default: () => <div data-testid="filter-modal">Filter Modal</div>,
}));

vi.mock('./userManagementAction', () => ({
  default: () => <div data-testid="action-cell">Actions</div>,
}));

vi.mock('@hooks/useFilter', () => ({
  default: () => ({
    filters: {},
    setFilters: vi.fn(),
  }),
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'IRC' },
  }),
}));

vi.mock('@components/List', () => ({
  __esModule: true,
  default: ({
    columns,
    listHeader,
    headerControls,
  }: {
    columns: Array<{
      id?: string;
      accessorKey?: string;
      header: React.ReactNode;
      cell?: (props: {
        row: { original: typeof mockUserRow };
      }) => React.ReactNode;
    }>;
    listHeader: React.ReactNode;
    headerControls: React.ReactNode;
  }) => (
    <div>
      <div data-testid="list-header">{listHeader}</div>
      <div data-testid="list-filters">{headerControls}</div>
      <table data-testid="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.id ?? col.accessorKey}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {columns.map((col, idx: number) => (
              <td key={idx}>
                {typeof col.cell === 'function'
                  ? col.cell({ row: { original: mockUserRow } })
                  : '—'}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  ),
}));

// ─── Dummy Data ─────────────────────────────────────────────
const mockUserRow = {
  id: 1,
  first_name: 'Amar',
  middle_name: 'B.',
  last_name: 'Shrestha',
  image: '',
  email: 'amar@example.com',
  is_active: true,
  is_superuser: false,
  active_role: 'Admin',
  date_joined: '2023-01-01T00:00:00Z',
  last_login: '2024-06-01T10:00:00Z',
  irc_count: {
    count: 1,
    details: [{ name: 'IRC Kathmandu', role: 'Admin', status: 'Active' }],
  },
};

describe('UserManagementTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <UserManagementTable />
        </MemoryRouter>
      </TestProvider>,
    );

  // it('renders table headers and user row', () => {
  //   renderComponent();

  //   const table = screen.getByTestId('data-table');
  //   expect(table).toBeInTheDocument();

  //   const headers = within(table).getAllByRole('columnheader');
  //   expect(headers.length).toBeGreaterThan(0);
  //   expect(screen.getByText(/user/i)).toBeInTheDocument();
  //   expect(screen.getByText(/status/i)).toBeInTheDocument();
  // });

  // it('renders list header and filter button', () => {
  //   renderComponent();

  //   expect(screen.getByTestId('list-header')).toBeInTheDocument();
  //   expect(screen.getByTestId('filter-button')).toBeInTheDocument();
  // });

  // it('opens filter drawer when filter button is clicked', () => {
  //   renderComponent();

  //   const btn = screen.getByTestId('filter-button');
  //   fireEvent.click(btn);

  //   // After click, the filter modal should still be mounted
  //   expect(screen.getByTestId('filter-modal')).toBeInTheDocument();
  // });

  // it('renders actions cell for each row', () => {
  //   renderComponent();

  //   expect(screen.getByTestId('action-cell')).toBeInTheDocument();
  // });

  it('displays IRC membership correctly as 1 IRC', () => {
    renderComponent();

    expect(screen.getByText(/1 IRC/i)).toBeInTheDocument();
  });
});
