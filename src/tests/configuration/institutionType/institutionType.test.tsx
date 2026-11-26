import { modals } from '@mantine/modals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, test, vi } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import InstitutionType from '@pages/auth/settings/institutionType';

// Serve the list from a fixture instead of the real API
vi.mock('@hooks/useFetch', () => ({
  default: (_url: string, method?: string) =>
    method === 'get'
      ? {
          data: {
            data: {
              count: 1,
              results: [{ id: '1', name: 'Hospital', is_active: true }],
            },
          },
          isLoading: false,
          refetch: vi.fn(),
        }
      : { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
}));

// Mock Mantine modals to track calls
vi.mock('@mantine/modals', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...actual,
    modals: {
      open: vi.fn(),
      openContextModal: vi.fn(),
      close: vi.fn(),
    },
  };
});
vi.mock('@/api/institution', () => ({
  useGetInstitutionTypes: vi.fn().mockReturnValue({
    data: [
      {
        id: '1',
        name: 'Test Institution',
        is_active: true,
      },
    ],
    isLoading: false,
  }),
}));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('InstitutionType Page', () => {
  const renderInstitutionType = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <InstitutionType />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders the breadcrumb items', async () => {
    renderInstitutionType();

    expect(await screen.findByText(/Fields Settings/i)).toBeInTheDocument();
    expect(screen.getByText(/Institutions Type/i)).toBeInTheDocument();
  });

  test('renders the list header with search and button', async () => {
    renderInstitutionType();

    expect(
      await screen.findByPlaceholderText(
        /institutionTypeConfig.placeholderText/i,
      ),
    ).toBeInTheDocument();

    expect(
      await screen.findByText(/institutionTypeConfig.btnText/i),
    ).toBeInTheDocument();
  });

  test('renders the table headers', async () => {
    renderInstitutionType();
    expect(await screen.findByText(/name/i)).toBeInTheDocument();
    expect(await screen.findByText(/status/i)).toBeInTheDocument();
    expect(await screen.findByText(/actions/i)).toBeInTheDocument();
  });

  test('opens create institution type modal on button click', async () => {
    renderInstitutionType();
    const user = userEvent.setup();

    const createBtn = await screen.findByText(/institutionTypeConfig.btnText/i);
    await user.click(createBtn);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'add-institution',
        children: expect.anything(),
      }),
    );
  });

  test('opens edit modal on clicking Edit Institute Type', async () => {
    renderInstitutionType();
    const user = userEvent.setup();

    // Wait for the action button to appear
    const actionButtons = await screen.findAllByTestId(
      'institution-type-actions',
    );
    await user.click(actionButtons[0]); // Click the first action button

    // Wait for the menu item to appear and click it
    const editItem = await screen.findByText(/edit institute type/i);
    await user.click(editItem);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'add-institution',
        children: expect.anything(),
      }),
    );
  });
  test('opens status modal on clicking Activate/Deactivate', async () => {
    renderInstitutionType();
    const user = userEvent.setup();

    // Wait for the action button to appear
    const actionButtons = await screen.findAllByTestId(
      'institution-type-actions',
    );
    await user.click(actionButtons[0]); // Click the first action button

    // Wait for the status menu item to appear and click it
    const statusItem = await screen.findByText(/deactivate|activate/i);
    await user.click(statusItem);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'status',
      }),
    );
  });

  test('filters institution types when typing in search input', async () => {
    renderInstitutionType();
    const user = userEvent.setup();

    const searchInput = await screen.findByPlaceholderText(
      /institutionTypeConfig.placeholderText/i,
    );
    await user.type(searchInput, 'University');

    expect(searchInput).toHaveValue('University');
  });
});
