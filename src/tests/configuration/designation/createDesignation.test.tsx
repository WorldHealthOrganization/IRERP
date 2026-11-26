import { TestProvider } from '@/tests/component/TestProvider';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import { CreateDesignation } from '@pages/auth/settings/designation/createDesignation';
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

describe('CreateDesignation Form', () => {
  const renderCreateDesignation = () => {
    render(
      <QueryClientProvider client={queryClient}>
        <TestProvider>
          <MemoryRouter>
            <MantineProvider>
              <CreateDesignation
                title="Create Designation"
                desc="Fill in the designation details"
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
    renderCreateDesignation();
    expect(screen.getByLabelText(/Designation/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/type the designation name/i),
    ).toBeInTheDocument();
  });

  test('renders title and descriptions', () => {
    renderCreateDesignation();
    expect(screen.getByText('Create Designation')).toBeInTheDocument();
    expect(
      screen.getByText('Fill in the designation details'),
    ).toBeInTheDocument();
    expect(screen.getByText('Additional information')).toBeInTheDocument();
  });

  test('submit and cancel buttons exist', () => {
    renderCreateDesignation();
    expect(
      screen.getByText(/designationConfig.createDesignation.saveBtn/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/designationConfig.createDesignation.cancelBtn/i),
    ).toBeInTheDocument();
  });

  test('submit button is enabled by default', () => {
    renderCreateDesignation();
    const submitButton = screen.getByText(
      /designationConfig.createDesignation.saveBtn/i,
    );
    expect(submitButton).toBeEnabled();
  });

  test('closes modal when cancel button clicked', async () => {
    renderCreateDesignation();
    const cancelButton = screen.getByText(
      /designationConfig.createDesignation.cancelBtn/i,
    );
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('add-designations');
    });
  });
});
