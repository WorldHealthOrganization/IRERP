import { TestProvider } from '@/tests/component/TestProvider';
import WorkingStatus from '@pages/auth/settings/working-status';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, vi } from 'vitest';

vi.mock('@hooks/useFetch', async () => {
  const actual =
    await vi.importActual<typeof import('@hooks/useFetch')>('@hooks/useFetch');
  return {
    ...actual,
    default: vi.fn(() => ({ mutate: vi.fn() })),
  };
});
vi.mock('@components/List', () => ({
  __esModule: true,
  default: ({ title, columns, headerBtns, listHeader }: any) => (
    <div>
      <h1>{title}</h1>
      {headerBtns?.map((btn: any, idx: number) => (
        <div key={idx} data-testid={`header-btn-${idx}`}>
          {btn}
        </div>
      ))}
      {listHeader && <div data-testid="list-header">{listHeader}</div>}
      {columns &&
        columns.map((col: any) => (
          <div key={col.id || col.header}>{col.header}</div>
        ))}
    </div>
  ),
}));

vi.mock('@components/List/Actions', () => ({
  __esModule: true,
  default: ({ actions }: any) => (
    <div>
      {actions.map((action: any) => (
        <button
          key={action.id}
          data-testid={`action-${action.id}`}
          onClick={action.onClick}
        >
          {action.tooltip}
        </button>
      ))}
    </div>
  ),
}));
vi.mock('@pages/auth/settings/working-status/createWorkingStatus', () => ({
  CreateWorkingStatus: ({ onSubmit }: any) => (
    <div>
      <button data-testid="submit-create" onClick={onSubmit}>
        Submit Form
      </button>
    </div>
  ),
}));

describe('<WorkingStatus />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <WorkingStatus />
        </MemoryRouter>
      </TestProvider>,
    );

  test('renders the Working Status title', () => {
    renderComponent();
    expect(screen.getByText('Working Status')).toBeInTheDocument();
  });

  test('toggles the create form when create/close button is clicked', async () => {
    renderComponent();

    const createBtn = screen.getByRole('button', { name: /create/i });
    expect(createBtn).toBeInTheDocument();

    fireEvent.click(createBtn);

    await waitFor(() => {
      expect(screen.getByTestId('list-header')).toBeInTheDocument();
    });

    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByTestId('list-header')).not.toBeInTheDocument();
    });
  });

  test('calls onSubmit and closes the form', async () => {
    renderComponent();
    const createBtn = screen.getByRole('button', { name: /create/i });
    fireEvent.click(createBtn);

    const submitBtn = await screen.findByTestId('submit-create');
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.queryByTestId('list-header')).not.toBeInTheDocument();
    });
  });
});
