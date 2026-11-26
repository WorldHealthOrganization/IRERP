import { TestProvider } from '@/tests/component/TestProvider';
import { TAuditlog } from '@/validations/auditlog.validation';
import AuditLogModal from '@pages/auth/settings/auditLog/modals/auditLogModal';
import { render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
// Mock dependencies
vi.mock('@mantine/modals');
vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual<typeof import('react-router-dom')>(
    'react-router-dom',
  )),
  useNavigate: () => vi.fn(),
}));

describe('AuditLogModal', () => {
  // old_values/new_values are field -> value maps from the API; the schema
  // still declares them as arrays (fixed separately), hence the cast
  const mockAuditLog = {
    id: '1',
    fullname: 'John Doe',
    created_at: '2023-01-01T00:00:00Z',
    old_values: { name: 'Old Name', description: 'Old Description' },
    new_values: { name: 'New Name', description: 'New Description' },
    updated_fields: ['name', 'description'],
    model_name: 'IRC',
    object_id: 123,
    target: 'Test Target',
    verb: 'updated',
    log_text: 'Some changes were made',
  } as unknown as TAuditlog & { target: string; log_text: string };

  beforeEach(() => {
    vi.clearAllMocks();
  });
  const renderAuditLogModal = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AuditLogModal auditLog={mockAuditLog} />
        </MemoryRouter>
      </TestProvider>,
    );
  };
  it('renders basic information correctly', () => {
    renderAuditLogModal();

    // Combine the expected text exactly as it appears in the component
    const expectedText = `Changed by ${mockAuditLog.fullname}. • ${dayjs(mockAuditLog.created_at).format('MMM D, YYYY, hh:mm A')}`;

    expect(screen.getByText(expectedText)).toBeInTheDocument();
    expect(screen.getByText('Changes made on:')).toBeInTheDocument();
    expect(screen.getByText(mockAuditLog.target)).toBeInTheDocument();
    expect(screen.getByText('Category:')).toBeInTheDocument();
    expect(screen.getByText('Change Type:')).toBeInTheDocument();
    expect(screen.getByText('Changes Made')).toBeInTheDocument();
    expect(screen.getByText(mockAuditLog.log_text)).toBeInTheDocument();
  });

  it('renders the close button', () => {
    renderAuditLogModal();

    const closeButton = screen.getByRole('button');
    expect(closeButton).toBeInTheDocument();
  });

  it('renders the table when there are values', () => {
    renderAuditLogModal();

    // Check table headers
    expect(
      screen.getByRole('columnheader', { name: 'Field' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: 'Previous' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: 'Updated' }),
    ).toBeInTheDocument();

    // Check table cells - adjust the level based on your actual DOM structure
    // expect(screen.getByRole('cell', { name: /name/i })).toBeInTheDocument();
    // expect(
    //   screen.getByRole('cell', { name: /description/i }),
    // ).toBeInTheDocument();
  });

  it('does not render table when no values', () => {
    const noValuesAuditLog = {
      ...mockAuditLog,
      updated_fields: [],
      old_values: {},
      new_values: {},
    } as unknown as TAuditlog;

    render(
      <TestProvider>
        <MemoryRouter>
          <AuditLogModal auditLog={noValuesAuditLog} />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.queryByText('Field')).not.toBeInTheDocument();
    expect(screen.queryByText('Previous')).not.toBeInTheDocument();
    expect(screen.queryByText('Updated')).not.toBeInTheDocument();
  });

  it('renders IRC as clickable when model_name is IRC', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AuditLogModal auditLog={mockAuditLog} />
        </MemoryRouter>
      </TestProvider>,
    );

    const ircTarget = screen.getByText(mockAuditLog.target);
    expect(ircTarget).toHaveClass('cursor-pointer');
    expect(ircTarget).toHaveClass('hover:underline');
  });

  it('renders non-IRC as non-clickable', () => {
    const nonIrcAuditLog = {
      ...mockAuditLog,
      model_name: 'User',
    };

    render(
      <TestProvider>
        <MemoryRouter>
          <AuditLogModal auditLog={nonIrcAuditLog} />
        </MemoryRouter>
        ,
      </TestProvider>,
    );

    const target = screen.getByText(nonIrcAuditLog.target);
    expect(target).not.toHaveClass('cursor-pointer');
    expect(target).not.toHaveClass('hover:underline');
  });
});
