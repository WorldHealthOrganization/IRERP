import { modals } from '@mantine/modals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, test, vi } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import Institutions from '@pages/auth/settings/institutions';

// Serve the list from a fixture instead of the real API
vi.mock('@hooks/useFetch', () => ({
  default: (_url: string, method?: string) =>
    method === 'get'
      ? {
          data: {
            data: {
              count: 1,
              results: [
                {
                  id: '1',
                  name: 'Nepal University',
                  city: 'Kathmandu',
                  street: 'Pulchowk',
                  primary_email: 'info@example.edu',
                  status: 'active',
                },
              ],
            },
          },
          isLoading: false,
          refetch: vi.fn(),
        }
      : { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
}));

vi.mock('@mantine/modals', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...actual,
    modals: {
      open: vi.fn(),
      openContextModal: vi.fn(),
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

describe('Institutions Page', () => {
  const renderInstitutions = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Institutions />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders the breadcrumb items', async () => {
    renderInstitutions();

    expect(await screen.findByText(/Fields Settings/i)).toBeInTheDocument();

    const institutionsElements = await screen.findAllByText(/Institutions/i);
    // pick the one that is a link
    const institutionsLink = institutionsElements.find(
      (el) => el.tagName === 'A',
    );
    expect(institutionsLink).toBeInTheDocument();
  });

  test('renders the list header', async () => {
    renderInstitutions();
    expect(
      await screen.findByPlaceholderText(/search for institution/i),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/institutionConfig.btnText/i),
    ).toBeInTheDocument();
  });

  test('renders the institutions table headers', async () => {
    renderInstitutions();
    expect(await screen.findByText(/Institution Name/i)).toBeInTheDocument();
    expect(await screen.findByText(/Email Address/i)).toBeInTheDocument();
    expect(await screen.findByText(/Status/i)).toBeInTheDocument();
  });

  test('opens create institution modal on button click', async () => {
    renderInstitutions();
    const user = userEvent.setup();

    const createButton = await screen.findByText(/institutionConfig.btnText/i);
    await user.click(createButton);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'institution',
        children: expect.anything(),
      }),
    );
  });

  test('renders breadcrumb links correctly', async () => {
    renderInstitutions();
    const institutionsLinks = await screen.findAllByText(/Institutions/i);
    const institutionsLink = institutionsLinks.find(
      (el) => el.tagName === 'A', // or any condition to select the correct one
    );
    expect(institutionsLink).toHaveAttribute('href', window.location.pathname);
  });
  test('updates filter when typing in search input', async () => {
    renderInstitutions();
    const user = userEvent.setup();

    const searchInput = await screen.findByPlaceholderText(
      /search for institution/i,
    );
    await user.type(searchInput, 'Nepal');

    // Optionally assert API or debounce logic if applicable
    expect(searchInput).toHaveValue('Nepal');
  });

  test('opens menu actions dropdown', async () => {
    renderInstitutions();
    const user = userEvent.setup();

    const actionIcon = await screen.findByRole('button', { name: '' }); // Adjust role if needed
    await user.click(actionIcon);

    expect(await screen.findByText(/Edit Institution/i)).toBeInTheDocument();
    expect(screen.getByText(/Remove Institution/i)).toBeInTheDocument();
  });
  test('opens edit modal on clicking Edit Institution', async () => {
    renderInstitutions();
    const user = userEvent.setup();

    const actionIcon = await screen.findByRole('button', { name: '' });
    await user.click(actionIcon);

    const editBtn = await screen.findByText(/Edit Institution/i);
    await user.click(editBtn);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'institution',
      }),
    );
  });

  test('opens delete modal on clicking Remove Institution', async () => {
    renderInstitutions();
    const user = userEvent.setup();

    const actionIcon = await screen.findByRole('button', { name: '' });
    await user.click(actionIcon);

    const deleteBtn = await screen.findByText(/Remove Institution/i);
    await user.click(deleteBtn);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'delete',
      }),
    );
  });

  test('opens status modal on clicking Deactivate/Activate', async () => {
    renderInstitutions();
    const user = userEvent.setup();

    const actionIcon = await screen.findByRole('button', { name: '' });
    await user.click(actionIcon);

    const statusBtn = await screen.findByText(/Deactivate/i);
    await user.click(statusBtn);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'status',
      }),
    );
  });

  test('renders institution row from API', async () => {
    renderInstitutions();
    expect(await screen.findByText('Nepal University')).toBeInTheDocument();
    expect(await screen.findByText(/Kathmandu/i)).toBeInTheDocument();
    expect(await screen.findByText(/info@example.edu/i)).toBeInTheDocument();
    expect(await screen.findByText(/active/i)).toBeInTheDocument();
  });
});
