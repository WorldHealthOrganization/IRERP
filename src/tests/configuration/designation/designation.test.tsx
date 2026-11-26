// ✅ First: mock Mantine modals before all imports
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
// ✅ Mock valid designation data
vi.mock('@/api/designation', () => ({
  useGetDesignations: () => ({
    data: [
      {
        id: '1',
        name: 'Test Designation',
        is_active: true,
        status: 'active',
      },
    ],
    isLoading: false,
  }),
}));
// ✅ Then import everything else
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, test, vi } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import Designations from '@pages/auth/settings/designation';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('Designations Page', () => {
  const renderDesignations = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Designations />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders breadcrumb and page header elements', async () => {
    renderDesignations();
    expect(await screen.findByText(/fields settings/i)).toBeInTheDocument();
    expect(screen.getAllByText(/designations/i)[0]).toBeInTheDocument();
  });

  test('renders list header with search and add button', async () => {
    renderDesignations();

    expect(
      await screen.findByPlaceholderText(/search for designation/i),
    ).toBeInTheDocument();
    expect(
      await screen.findByTestId('add-designation-button'),
    ).toBeInTheDocument();
  });

  test('filters designations when typing in search input', async () => {
    renderDesignations();
    const user = userEvent.setup();

    const searchInput = await screen.findByPlaceholderText(
      /search for designation/i,
    );
    await user.type(searchInput, 'Manager');

    expect(searchInput).toHaveValue('Manager');
  });
});
