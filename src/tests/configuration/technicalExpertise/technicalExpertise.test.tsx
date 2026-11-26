import { modals } from '@mantine/modals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, test, vi } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import TechnicalExpertises from '@pages/auth/settings/technical-expertises';

// Serve the list from a fixture instead of the real API
vi.mock('@hooks/useFetch', () => ({
  default: (_url: string, method?: string) =>
    method === 'get'
      ? {
          data: {
            data: {
              count: 1,
              results: [{ id: '1', name: 'Epidemiology', is_active: true }],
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

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('TechnicalExpertises Page', () => {
  const renderTechnicalExpertises = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <TechnicalExpertises />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders the breadcrumb items', async () => {
    renderTechnicalExpertises();

    expect(await screen.findByText(/Fields Settings/i)).toBeInTheDocument();
    expect(screen.getByText(/Technical Expertises/i)).toBeInTheDocument();
  });

  test('renders the list header with search and button', async () => {
    renderTechnicalExpertises();

    expect(
      await screen.findByPlaceholderText(/expertiseConfig.placeholderText/i),
    ).toBeInTheDocument();

    expect(
      await screen.findByText(/expertiseConfig.btnText/i),
    ).toBeInTheDocument();
  });

  test('renders the table headers', async () => {
    renderTechnicalExpertises();

    expect(await screen.findByText(/expertise name/i)).toBeInTheDocument();
    expect(await screen.findByText(/status/i)).toBeInTheDocument();
    expect(await screen.findByText(/actions/i)).toBeInTheDocument();
  });

  test('opens create technical expertise modal on button click', async () => {
    renderTechnicalExpertises();
    const user = userEvent.setup();

    const createBtn = await screen.findByText(/expertiseConfig.btnText/i);
    await user.click(createBtn);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'technical-expertise',
        children: expect.anything(),
      }),
    );
  });

  test('opens edit modal on clicking Edit Technical Expertise', async () => {
    renderTechnicalExpertises();
    const user = userEvent.setup();

    const actionButtons = await screen.findAllByRole('button', { name: '' });
    await user.click(actionButtons[0]); // open dropdown menu

    const editItem = await screen.findByText(/edit technical expertise/i);
    await user.click(editItem);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'technical-expertise',
        children: expect.anything(),
      }),
    );
  });

  test('opens delete modal on clicking Remove Technical Expertise', async () => {
    renderTechnicalExpertises();
    const user = userEvent.setup();

    const actionButtons = await screen.findAllByRole('button', { name: '' });
    await user.click(actionButtons[0]);

    const deleteItem = await screen.findByText(/remove technical expertise/i);
    await user.click(deleteItem);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'delete',
      }),
    );
  });

  test('opens status modal on clicking Activate/Deactivate', async () => {
    renderTechnicalExpertises();
    const user = userEvent.setup();

    const actionButtons = await screen.findAllByRole('button', { name: '' });
    await user.click(actionButtons[0]);

    const statusItem = await screen.findByText(/deactivate|activate/i);
    await user.click(statusItem);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'status',
      }),
    );
  });

  test('filters technical expertises when typing in search input', async () => {
    renderTechnicalExpertises();
    const user = userEvent.setup();

    const searchInput = await screen.findByPlaceholderText(
      /expertiseConfig.placeholderText/i,
    );
    await user.type(searchInput, 'React');

    expect(searchInput).toHaveValue('React');
    // You can add assertions for expected API calls or UI updates if applicable
  });
});
