import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import AccrediatingAgencies from '@pages/auth/settings/acccrediatingAgencies';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Serve the list from a fixture instead of the real API
vi.mock('@hooks/useFetch', () => ({
  default: (_url: string, method?: string) =>
    method === 'get'
      ? {
          data: {
            data: {
              count: 1,
              results: [{ id: '1', name: 'Test Agency', is_active: true }],
            },
          },
          isLoading: false,
          refetch: vi.fn(),
        }
      : { mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false },
}));

// Mock ResizeObserver for Mantine
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Spy on modals.open
vi.mock('@mantine/modals', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/modals')>();
  return {
    ...actual,
    modals: {
      ...actual.modals,
      open: vi.fn(),
      openContextModal: vi.fn(),
    },
  };
});

describe('AccrediatingAgencies Page', () => {
  const renderPage = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AccrediatingAgencies />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('opens delete modal on clicking delete action', async () => {
    renderPage();
    const user = userEvent.setup();

    const menuButtons = await screen.findAllByTestId('agency-menu-button');
    await user.click(menuButtons[0]);

    const deleteItem = await screen.findByText(/remove agency/i);
    await user.click(deleteItem);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'delete',
        innerProps: expect.objectContaining({
          title: expect.any(String),
          desc: expect.any(String),
          url: expect.stringContaining('/accrediting-agencies/'),
        }),
      }),
    );
  });

  test('opens status modal on clicking activate/deactivate action', async () => {
    renderPage();
    const user = userEvent.setup();

    const menuButtons = await screen.findAllByTestId('agency-menu-button');
    await user.click(menuButtons[0]);

    const statusItem = await screen.findByText(/activate|deactivate agency/i);
    await user.click(statusItem);

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'status',
        innerProps: expect.objectContaining({
          title: expect.stringMatching(/activate|deactivate/i),
          desc: expect.stringContaining(
            'Users will no longer be able to select',
          ),
          url: expect.stringMatching(/\/accrediting-agencies\//),
        }),
      }),
    );
  });

  test('opens create agency modal on clicking create button', async () => {
    renderPage();
    const user = userEvent.setup();

    const createBtn = await screen.findByText(/accrediationConfig.btnText/i);
    await user.click(createBtn);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'add-agency',
        children: expect.anything(),
      }),
    );
  });

  test('renders the list header with search and button', async () => {
    renderPage();

    expect(
      await screen.findByPlaceholderText(/search for a agency name/i),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/accrediationConfig.btnText/i),
    ).toBeInTheDocument();
  });

  test('renders table headers', async () => {
    renderPage();

    expect(await screen.findByText(/accrediting agency/i)).toBeInTheDocument();
    expect(screen.getByText(/status/i)).toBeInTheDocument();
    expect(screen.getByText(/actions/i)).toBeInTheDocument();
  });

  test('renders active/inactive status badges', async () => {
    renderPage();

    const badges = await screen.findAllByText(/active|inactive/i);
    expect(badges.length).toBeGreaterThan(0);
    badges.forEach((badge) => {
      expect(['active', 'inactive']).toContain(
        badge.textContent?.toLowerCase(),
      );
    });
  });

  test('displays correct breadcrumb navigation', async () => {
    renderPage();

    const breadcrumbs = await screen.findAllByRole('link');
    const texts = breadcrumbs.map((b) => b.textContent?.toLowerCase());
    expect(texts).toEqual(
      expect.arrayContaining(['fields settings', 'accrediting agencies']),
    );
  });

  test('opens edit modal on clicking edit action', async () => {
    renderPage();
    const user = userEvent.setup();

    // Open the action menu
    const menuButtons = await screen.findAllByTestId('agency-menu-button');
    await user.click(menuButtons[0]);

    // Find and click the edit menu item
    const editItem = await screen.findByText(/edit agency/i);
    await user.click(editItem);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'add-agency',
        children: expect.anything(),
      }),
    );
  });
});
