import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import { MantineProvider } from '@mantine/core';
import rolePermissionModal from '@pages/auth/ircReview/components/ManageRolePermission';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Set up ResizeObserver mock
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Mock dependencies
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'Test IRC' },
  }),
}));

vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(() => ({
    data: {
      data: {
        results: [
          {
            id: 1,
            role: 'chairman',
            summary: true,
            details: false,
            research_profile: false,
            membership: false,
            documents: true,
            physical_visit: false,
          },
          {
            id: 2,
            role: 'secretary',
            summary: false,
            details: true,
            research_profile: true,
            membership: false,
            documents: false,
            physical_visit: true,
          },
        ],
      },
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  })),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useParams: () => ({ id: '123' }),
  };
});

describe('ManageRolePermission Modal', () => {
  const renderModal = () => {
    render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <MemoryRouter>{rolePermissionModal.children}</MemoryRouter>
        </MantineProvider>
      </TestProvider>,
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders modal title and description', async () => {
    renderModal();

    await waitFor(() => {
      expect(screen.getByText(/manageRole.title/i)).toBeInTheDocument();
      expect(screen.getByText(/manageRole.description/i)).toBeInTheDocument();
    });
  });

  test('renders Save and Discard buttons', async () => {
    renderModal();

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /save changes/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /discard/i }),
      ).toBeInTheDocument();
    });
  });
});
