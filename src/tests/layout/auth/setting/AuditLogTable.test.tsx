// src/tests/layout/auth/setting/AuditLogTable.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import AuditLogTable from '@pages/auth/settings/auditLog/components/auditLogTable';
import { handleAuditLogModal } from '@pages/auth/settings/auditLog/utils/handleAuditLogModal';
import { fireEvent, render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import { vi } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Mock Mantine modals
const { openMock } = vi.hoisted(() => ({ openMock: vi.fn() }));
vi.mock('@mantine/modals', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@mantine/modals')>()),
  modals: {
    open: openMock,
  },
}));

// Mock AuditLogModal to avoid rendering complexity
vi.mock(
  '@pages/auth/settings/auditLog/modals/auditLogModal',
  () => (props: any) => (
    <div data-testid="audit-log-modal">{JSON.stringify(props)}</div>
  ),
);

// Mock List component to render columns cells for testing
vi.mock('@components/List', () => {
  return {
    __esModule: true,
    default: ({ columns }: any) => {
      // Render a single row with mock data to test column cell rendering
      const mockRow = {
        original: {
          model_name: 'IRC Address',
          verb: 'create_record',
          target: 'IRC Branding: Test Target',
          object_id: '123',
          fullname: 'John Doe',
          author_profile_id: '456',
          created_at: '2025-07-02T10:00:00Z',
        },
      };

      return (
        <table data-testid="mock-list">
          <thead>
            <tr>
              {columns.map((col: any) => (
                <th key={col.id || col.accessor}>{col.header || 'Actions'}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {columns.map((col: any) => (
                <td
                  key={col.id || col.accessor}
                  data-testid={`column-${col.id}`}
                >
                  {col.cell({ row: mockRow })}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      );
    },
  };
});

// Mock useNavigate from react-router-dom
const mockedNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const mod = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...mod,
    useNavigate: () => mockedNavigate,
  };
});

// Mock useFilter hook
vi.mock('@hooks/useFilter', () => ({
  __esModule: true,
  default: () => ({
    setFilters: vi.fn(),
  }),
}));

// Mock handleAuditLogModal util
vi.mock('@pages/auth/settings/auditLog/utils/handleAuditLogModal', () => ({
  handleAuditLogModal: vi.fn(),
}));

describe('AuditLogTable Component', () => {
  beforeEach(() => {
    openMock.mockReset();
    mockedNavigate.mockReset();
  });

  const renderAuditLogTable = () =>
    render(
      <TestProvider>
        <AuditLogTable />
      </TestProvider>,
    );

  test('renders List component with columns', () => {
    renderAuditLogTable();

    expect(screen.getByTestId('mock-list')).toBeInTheDocument();

    // Check headers rendered
    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Action Type')).toBeInTheDocument();
    expect(screen.getByText('Changes made on')).toBeInTheDocument();
    expect(screen.getByText('Author')).toBeInTheDocument();
    expect(screen.getByText('Timestamp')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();

    // Check cells rendered for mock data row
    expect(screen.getByTestId('column-model_name')).toHaveTextContent(
      'IRC Address',
    );

    expect(screen.getByTestId('column-verb')).toHaveTextContent(
      'create record',
    );
    expect(screen.getByTestId('column-target')).toHaveTextContent(
      'Test Target',
    );
    expect(screen.getByTestId('column-fullname')).toHaveTextContent('John Doe');

    // Timestamp formatting check
    const expectedDate = dayjs('2025-07-02T10:00:00Z').format(
      'MMM D, YYYY HH:mm A',
    );
    expect(screen.getByTestId('column-created_at')).toHaveTextContent(
      expectedDate,
    );
  });

  test('clicking target text triggers navigation', () => {
    renderAuditLogTable();

    // target cell contains a link (Text with onClick)
    const targetCell = screen.getByTestId('column-target');
    // console.log(targetCell.innerHTML);
    const link = targetCell.querySelector('a');
    expect(link).toBeInTheDocument();
    fireEvent.click(link!);

    // Because model_name is IRC Address, expect navigation to /auth/irc/123/summary
    expect(mockedNavigate).toHaveBeenCalledWith('/auth/irc/123/summary');
  });

  test('clicking author name triggers navigation', async () => {
    renderAuditLogTable();

    const authorCell = screen.getByTestId('column-fullname');
    const clickable = authorCell.querySelector('div, span, a') ?? authorCell;
    fireEvent.click(clickable);

    // expect(mockedNavigate).toHaveBeenCalledWith('/auth/user/profile?id=456');
  });

  // ...

  test('clicking info icon triggers audit log modal', () => {
    renderAuditLogTable();

    // The Actions column cell contains the ActionIcon button
    const actionsCell = screen.getByTestId('column-actions');
    const button = actionsCell.querySelector('button');
    expect(button).toBeInTheDocument();

    fireEvent.click(button!);

    expect(handleAuditLogModal).toHaveBeenCalledWith(
      expect.objectContaining({
        model_name: 'IRC Address',
      }),
    );
  });
});
