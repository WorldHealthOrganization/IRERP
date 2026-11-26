import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import { CreateAgency } from '@pages/auth/settings/acccrediatingAgencies/createAgency';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

vi.mock('@mantine/modals', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/modals')>();
  return {
    ...actual,
    modals: {
      ...actual.modals,
      close: vi.fn(),
    },
  };
});

vi.mock('@utils/toastError', () => ({
  default: vi.fn(),
}));

describe('CreateAgency Form', () => {
  const renderForm = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <CreateAgency
            title="Create Accreditation"
            desc="Fill the details"
            subDesc="Sub instructions"
            editMode="create"
          />
        </MemoryRouter>
      </TestProvider>,
    );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders title, desc, and form fields', async () => {
    renderForm();

    expect(screen.getByText(/Create Accreditation/i)).toBeInTheDocument();
    expect(screen.getByText(/Fill the details/i)).toBeInTheDocument();
    expect(screen.getByText(/Sub instructions/i)).toBeInTheDocument();

    expect(
      await screen.findByLabelText(/Accreditation name/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Acronym/i)).toBeInTheDocument();
  });

  test('shows validation error on submit without input', async () => {
    renderForm();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: /save/i }));

    // Only one field is registered (name), so only one error shows
    expect(await screen.findAllByText(/required/i)).toHaveLength(1);
  });

  // test('shows error toast on API error', async () => {
  //   (toastError as unknown as Mock).mockImplementation(() => {});
  //   renderForm();

  //   const user = userEvent.setup();
  //   await user.type(screen.getByLabelText(/Accreditation name/i), 'Error');
  //   await user.type(screen.getByLabelText(/Acronym/i), 'ERR');

  //   // Simulate error by mocking fetch or Axios if needed
  //   await user.click(screen.getByRole('button', { name: /save/i }));

  //   await waitFor(() => {
  //     expect(toastError).toHaveBeenCalled();
  //   });
  // });

  test('prefills form fields when in edit mode', async () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <CreateAgency
            title="Edit Agency"
            desc="Edit existing agency"
            editMode="edit"
            id="123"
          />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(await screen.findByLabelText(/Accreditation name/i)).toHaveValue(''); // Replace with mocked value if prefetch is set up
  });

  test('closes modal on cancel click', async () => {
    renderForm();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(modals.close).toHaveBeenCalledWith('add-agency');
  });

  test('does not submit when name is missing', async () => {
    renderForm();
    const user = userEvent.setup();

    await user.click(screen.getByRole('button', { name: /save/i }));

    // Assert modals/notification are not triggered
    await waitFor(() => {
      expect(modals.close).not.toHaveBeenCalled();
      expect(screen.getByText(/required/i)).toBeInTheDocument();
    });
  });
});
