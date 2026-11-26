import { TestProvider } from '@/tests/component/TestProvider';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import { CreateInsitutionType } from '@pages/auth/settings/institutionType/createInstitutionType';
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

describe('CreateInstitutionType Form', () => {
  const renderCreateInstitutionType = () => {
    render(
      <QueryClientProvider client={queryClient}>
        <TestProvider>
          <MemoryRouter>
            <MantineProvider>
              <CreateInsitutionType
                title="Create Institution Type"
                desc="Fill in the institution type details"
                subDesc="Additional details"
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
    renderCreateInstitutionType();
    expect(screen.getByLabelText(/Institution type/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/type the institute type name/i),
    ).toBeInTheDocument();
  });

  test('submit and cancel buttons exist', () => {
    renderCreateInstitutionType();
    expect(
      screen.getByText(/institutionTypeConfig.createInstitution.saveBtn/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/institutionTypeConfig.createInstitution.cancelBtn/i),
    ).toBeInTheDocument();
  });

  test('submit button is enabled by default', () => {
    renderCreateInstitutionType();
    const submitButton = screen.getByText(
      /institutionTypeConfig.createInstitution.saveBtn/i,
    );
    expect(submitButton).toBeEnabled();
  });

  test('closes modal when cancel button clicked', async () => {
    renderCreateInstitutionType();

    const cancelButton = screen.getByText(
      /institutionTypeConfig.createInstitution.cancelBtn/i,
    );
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('add-institution');
    });
  });
});
