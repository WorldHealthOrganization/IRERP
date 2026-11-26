import { TestProvider } from '@/tests/component/TestProvider';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import { CreateDegree } from '@pages/auth/settings/degree/createDegree';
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

vi.mock('@utils/toastError', () => ({
  default: vi.fn(),
}));

describe('CreateDegree Form', () => {
  const renderCreateDegree = () => {
    render(
      <QueryClientProvider client={queryClient}>
        <TestProvider>
          <MemoryRouter>
            <MantineProvider>
              <CreateDegree
                title="Create Degree"
                desc="Fill in the degree details"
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
    renderCreateDegree();
    expect(screen.getByLabelText(/Degree/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/type the degree name/i),
    ).toBeInTheDocument();
  });

  test('renders title and descriptions', () => {
    renderCreateDegree();
    expect(screen.getByText('Create Degree')).toBeInTheDocument();
    expect(screen.getByText('Fill in the degree details')).toBeInTheDocument();
    expect(screen.getByText('Additional information')).toBeInTheDocument();
  });

  test('submit and cancel buttons exist', () => {
    renderCreateDegree();
    expect(
      screen.getByText(/degreeConfig.createDegree.saveBtn/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/degreeConfig.createDegree.cancelBtn/i),
    ).toBeInTheDocument();
  });

  test('submit button is enabled by default', () => {
    renderCreateDegree();
    const submitButton = screen.getByText(/degreeConfig.createDegree.saveBtn/i);
    expect(submitButton).toBeEnabled();
  });

  test('closes modal when cancel button clicked', async () => {
    renderCreateDegree();
    const cancelButton = screen.getByText(
      /degreeConfig.createDegree.cancelBtn/i,
    );
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('add-degree');
    });
  });
});
