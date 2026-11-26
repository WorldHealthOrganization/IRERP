import { TestProvider } from '@/tests/component/TestProvider';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import { CreateDepartment } from '@pages/auth/settings/department/createDepartment';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Create a test query client
const queryClient = new QueryClient();

// Mock dependencies
vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
  },
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <div>{tkey}</div>,
}));

describe('CreateDepartment Form', () => {
  const renderCreateDepartment = () => {
    render(
      <QueryClientProvider client={queryClient}>
        <TestProvider>
          <MemoryRouter>
            <MantineProvider>
              <CreateDepartment
                title="Create Department"
                desc="Fill in the department details"
                subDesc="Additional information"
                editMode="create"
              />
            </MantineProvider>
          </MemoryRouter>
        </TestProvider>
      </QueryClientProvider>,
    );
  };

  beforeEach(() => {
    queryClient.clear();
    vi.clearAllMocks();
  });

  test('renders form fields', () => {
    renderCreateDepartment();
    expect(screen.getByLabelText(/Department/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/type the department name/i),
    ).toBeInTheDocument();
  });

  test('renders title and descriptions', () => {
    renderCreateDepartment();
    expect(screen.getByText('Create Department')).toBeInTheDocument();
    expect(
      screen.getByText('Fill in the department details'),
    ).toBeInTheDocument();
    expect(screen.getByText('Additional information')).toBeInTheDocument();
  });

  test('submit and cancel buttons exist', () => {
    renderCreateDepartment();
    expect(
      screen.getByText(/departmentConfig.createDepartment.saveBtn/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/departmentConfig.createDepartment.cancelBtn/i),
    ).toBeInTheDocument();
  });

  test('submit button is enabled by default', () => {
    renderCreateDepartment();
    const submitButton = screen.getByText(
      /departmentConfig.createDepartment.saveBtn/i,
    );
    expect(submitButton).toBeEnabled();
  });

  test('closes modal when cancel button clicked', async () => {
    renderCreateDepartment();
    const cancelButton = screen.getByText(
      /departmentConfig.createDepartment.cancelBtn/i,
    );
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('add-department');
    });
  });
});
