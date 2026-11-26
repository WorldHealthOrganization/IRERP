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

// 🧪 Mock modals
vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
    openContextModal: vi.fn(),
    close: vi.fn(),
  },
}));

// 🌍 Mock translation
vi.mock('react-i18next', async () => {
  const actual =
    await vi.importActual<typeof import('react-i18next')>('react-i18next');
  return {
    __esModule: true,
    ...actual,
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: {
        changeLanguage: () => new Promise(() => {}),
      },
    }),
    initReactI18next: {
      type: '3rdParty',
      init: () => {},
    },
  };
});

vi.mock('@hooks/useFilter', () => ({
  __esModule: true,
  default: () => ({
    setFilters: vi.fn(),
  }),
}));

vi.mock('@components/List', () => ({
  __esModule: true,
  default: ({ columns }: any) => {
    const Row = columns
      .find((col: any) => col.id === 'actions')
      .cell({
        row: {
          original: {
            id: 'test-id',
            name: 'Test Agency',
            is_active: true,
          },
        },
      });

    return (
      <div>
        <table>
          <thead>
            <tr>
              <th>Accrediting Agency</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Test Agency</td>
              <td>active</td>
              <td>{Row}</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  },
}));

// 🌐 ResizeObserver
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('AccrediatingAgencies Page', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });
  const renderAccrediatingAgencies = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AccrediatingAgencies />
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('renders breadcrumbs with correct items and links', () => {
    renderAccrediatingAgencies();
    const accreditingLinks = screen.getAllByText('Accrediting Agencies');
    expect(accreditingLinks.length).toBeGreaterThan(0);
  });

  test('menu actions open respective modals when clicked', async () => {
    renderAccrediatingAgencies();

    const menuButtons = screen.getAllByTestId('agency-menu-button');
    expect(menuButtons.length).toBeGreaterThan(0);

    await userEvent.click(menuButtons[0]);

    const editMenuItem = await screen.findByText(/edit agency/i);
    await userEvent.click(editMenuItem);
    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({ modalId: 'add-agency' }),
    );

    await userEvent.click(menuButtons[0]);

    const toggleStatusItem = await screen.findByText(/activate|deactivate/i);
    await userEvent.click(toggleStatusItem);
    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({ modal: 'status' }),
    );

    await userEvent.click(menuButtons[0]);

    const removeItem = await screen.findByText(/remove agency/i);
    await userEvent.click(removeItem);
    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({ modal: 'delete' }),
    );
  });
  test('menu shows Activate when is_active is false', async () => {
    vi.mocked(modals.openContextModal).mockClear();

    // Render with is_active = false
    vi.mock('@components/List', () => ({
      __esModule: true,
      default: ({ columns }: any) => {
        const Row = columns
          .find((col: any) => col.id === 'actions')
          .cell({
            row: {
              original: {
                id: 'inactive-id',
                name: 'Inactive Agency',
                is_active: false,
              },
            },
          });

        return (
          <table>
            <tbody>
              <tr>
                <td>Inactive Agency</td>
                <td>inactive</td>
                <td>{Row}</td>
              </tr>
            </tbody>
          </table>
        );
      },
    }));

    renderAccrediatingAgencies();

    const menuBtn = screen.getByTestId('agency-menu-button');
    await userEvent.click(menuBtn);

    const activateItem = await screen.findByText(/activate/i);
    expect(activateItem).toBeInTheDocument();

    await userEvent.click(activateItem);
    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'status',
        innerProps: expect.objectContaining({ status: false }),
      }),
    );
  });
});
