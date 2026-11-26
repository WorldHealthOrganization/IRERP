import { TestProvider } from '@/tests/component/TestProvider';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import { CreateExpertise } from '@pages/auth/settings/technical-expertises/createTechnicalExpertise';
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

describe('CreateExpertise Form', () => {
  const renderCreateExpertise = () => {
    render(
      <QueryClientProvider client={queryClient}>
        <TestProvider>
          <MemoryRouter>
            <MantineProvider>
              <CreateExpertise
                title="Create Technical Expertise"
                desc="Fill in the expertise details"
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
    renderCreateExpertise();
    expect(screen.getByLabelText(/Expertise/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/type the expertise name/i),
    ).toBeInTheDocument();
  });

  test('submit and cancel buttons exist', () => {
    renderCreateExpertise();
    expect(
      screen.getByText(/expertiseConfig.createExpertise.saveBtn/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/expertiseConfig.createExpertise.cancelBtn/i),
    ).toBeInTheDocument();
  });

  test('submit button is enabled by default', () => {
    renderCreateExpertise();
    const submitButton = screen.getByText(
      /expertiseConfig.createExpertise.saveBtn/i,
    );
    expect(submitButton).toBeEnabled();
  });

  test('closes modal when cancel button clicked', async () => {
    renderCreateExpertise();

    const cancelButton = screen.getByText(
      /expertiseConfig.createExpertise.cancelBtn/i,
    );
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('technical-expertise');
    });
  });
});
