import { TestProvider } from '@/tests/component/TestProvider';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import { CreateTrainingCertificate } from '@pages/auth/settings/tranings/createTraning';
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

describe('CreateTrainingCertificate Form', () => {
  const renderCreateTrainingCertificate = () => {
    render(
      <QueryClientProvider client={queryClient}>
        <TestProvider>
          <MemoryRouter>
            <MantineProvider>
              <CreateTrainingCertificate
                title="Create Training Certificate"
                desc="Fill in the training certificate details"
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

  // Translation is mocked to render its key, so the buttons are found by it
  const getSubmitButton = () =>
    screen
      .getByText('trainingConfig.createTraining.saveBtn')
      .closest('button')!;
  const getCancelButton = () =>
    screen
      .getByText('trainingConfig.editTraining.cancelBtn')
      .closest('button')!;

  test('renders form fields', () => {
    renderCreateTrainingCertificate();
    expect(screen.getByLabelText(/Label/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Enter Your Training Certificate/i),
    ).toBeInTheDocument();
  });

  test('submit and cancel buttons exist', () => {
    renderCreateTrainingCertificate();
    expect(getSubmitButton()).toBeInTheDocument();
    expect(getCancelButton()).toBeInTheDocument();
  });

  test('submit button remains enabled when validation fails', async () => {
    renderCreateTrainingCertificate();

    // Try to submit empty form
    const submitButton = getSubmitButton();
    fireEvent.click(submitButton);

    // Verify button stays enabled (since fields are optional)
    await waitFor(() => {
      expect(submitButton).toBeEnabled();
    });
  });

  test('closes modal when cancel button clicked', async () => {
    renderCreateTrainingCertificate();

    const cancelButton = getCancelButton();
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('add-certificate');
    });
  });
});
