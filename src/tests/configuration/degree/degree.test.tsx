import { modals } from '@mantine/modals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, test, vi } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import Degree from '@pages/auth/settings/degree';

// Serve the list from a fixture instead of the real API
vi.mock('@hooks/useFetch', () => ({
  default: (_url: string, method?: string) =>
    method === 'get'
      ? {
          data: {
            data: {
              count: 1,
              results: [
                { id: '1', name: 'Bachelor of Science', is_active: true },
              ],
            },
          },
          isLoading: false,
          refetch: vi.fn(),
        }
      : { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
}));

// Mock modals functions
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

describe('Degree Page', () => {
  const renderDegree = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Degree />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders list header with search input and add button', async () => {
    renderDegree();
    expect(
      await screen.findByPlaceholderText(/degreeConfig.placeholderText/i),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/degreeConfig.btnText/i),
    ).toBeInTheDocument();
  });

  test('renders table headers', async () => {
    renderDegree();
    expect(await screen.findByText(/degree name/i)).toBeInTheDocument();
    expect(await screen.findByText(/status/i)).toBeInTheDocument();
    expect(await screen.findByText(/actions/i)).toBeInTheDocument();
  });

  test('opens create degree modal on add button click', async () => {
    renderDegree();
    const user = userEvent.setup();

    const addButton = await screen.findByText(/degreeConfig.btnText/i);
    await user.click(addButton);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'add-degree',
        children: expect.anything(),
      }),
    );
  });

  test('opens edit modal on clicking Edit Degree', async () => {
    renderDegree();
    const user = userEvent.setup();

    // Open the actions menu of first row
    const actionButtons = await screen.findAllByRole('button', { name: '' }); // The menu trigger button might not have name, adjust if needed
    await user.click(actionButtons[0]);

    // Click 'Edit Degree' menu item
    const editItem = await screen.findByText(/Edit Degree/i);
    await user.click(editItem);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'add-degree',
        children: expect.anything(),
      }),
    );
  });

  test('opens delete modal on clicking Remove Degree', async () => {
    renderDegree();
    const user = userEvent.setup();

    const actionButtons = await screen.findAllByRole('button', { name: '' });
    await user.click(actionButtons[0]);

    const deleteItem = await screen.findByText(/Remove Degree/i);
    await user.click(deleteItem);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'delete',
      }),
    );
  });

  test('opens status modal on clicking Activate/Deactivate Degree', async () => {
    renderDegree();
    const user = userEvent.setup();

    const actionButtons = await screen.findAllByRole('button', { name: '' });
    await user.click(actionButtons[0]);

    const statusItem = await screen.findByText(/Deactivate|Activate/i);
    await user.click(statusItem);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'status',
      }),
    );
  });

  test('filters degrees on typing in search input', async () => {
    renderDegree();
    const user = userEvent.setup();

    const searchInput = await screen.findByPlaceholderText(
      /degreeConfig.placeholderText/i,
    );
    await user.type(searchInput, 'Bachelor');

    expect(searchInput).toHaveValue('Bachelor');
    // You can add assertions on API calls or filtered results if applicable
  });
});
