import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import { CreateInsitution } from '@pages/auth/settings/institutions/createInstitution';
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

vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
  },
}));

describe('CreateInstitution Form', () => {
  const renderCreateInstitution = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <CreateInsitution
            title="Create Institution"
            desc="Fill in the institution details"
            editMode="create"
          />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders form fields', async () => {
    renderCreateInstitution();
    // expect(await screen.findByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/acronyms/i)).toBeInTheDocument();
    expect(screen.getByText(/Contact Person/i)).toBeInTheDocument();
    expect(screen.getByText(/First Name/i)).toBeInTheDocument();
    expect(screen.getByText(/Last Name/i)).toBeInTheDocument();
    expect(screen.getByText(/Type of Institution/i)).toBeInTheDocument();
  });
  test('calls modal close on cancel', async () => {
    renderCreateInstitution();
    const cancelBtn = await screen.findByRole('button', { name: /cancel/i });
    fireEvent.click(cancelBtn);

    expect(modals.close).toHaveBeenCalledWith('institution');
  });
  test('submit button exists', async () => {
    renderCreateInstitution();
    expect(
      await screen.findByRole('button', { name: /save/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });
  test('displays validation error if submitted empty', async () => {
    renderCreateInstitution();

    // Use the test id to find the submit button
    const saveBtn = screen.getByTestId('submit-button');

    // Click submit without filling form fields
    fireEvent.click(saveBtn);

    // Wait for the validation error message for the "name" field
    await waitFor(() => {
      const errorMessages = screen.getAllByText(/name is required/i);
      expect(errorMessages.length).toBeGreaterThan(0);
    });
  });
  test('toggles institute nature segmented control', async () => {
    renderCreateInstitution();

    const privateBtn = screen.getByText(/Private \(For-Profit\)/i);
    fireEvent.click(privateBtn);

    await waitFor(() => {
      expect(screen.getAllByTestId('icon-check').length).toBeGreaterThan(0);
    });
  });

  test('shows error for missing contact person fields', async () => {
    renderCreateInstitution();
    fireEvent.click(screen.getByTestId('submit-button'));

    await waitFor(() => {
      expect(
        screen.getAllByText(/first name is required/i).length,
      ).toBeGreaterThan(0);
      expect(
        screen.getAllByText(/last name is required/i).length,
      ).toBeGreaterThan(0);
    });
  });
});
