import { TestProvider } from '@/tests/component/TestProvider';
import AuthExploreRegistries from '@pages/auth/exploreRegistries';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate, useParams } from 'react-router-dom';
import { describe, expect, vi, type Mock } from 'vitest';

// Mock ResizeObserver
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
// Mocks
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<any>('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
    useParams: vi.fn(),
    Outlet: () => <div data-testid="outlet" />,
  };
});

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'ERC Test' },
  }),
}));

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

describe('AuthExploreRegistries', () => {
  const mockedNavigate = vi.fn();

  beforeEach(() => {
    (useNavigate as unknown as Mock).mockReturnValue(mockedNavigate);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('renders with default tab if type is not provided', () => {
    (useParams as unknown as Mock).mockReturnValue({ id: '123' });

    render(
      <TestProvider>
        <MemoryRouter>
          <AuthExploreRegistries />
        </MemoryRouter>
      </TestProvider>,
    );
    expect(
      screen.getByText('exploreRegistry.ircRegistry.tabTitle'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('outlet')).toBeInTheDocument();
  });

  test('renders with correct active tab from URL param', () => {
    (useParams as unknown as Mock).mockReturnValue({
      id: '123',
      type: 'institutes',
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <AuthExploreRegistries />
        </MemoryRouter>
      </TestProvider>,
    );
    expect(
      screen.getByText('exploreRegistry.institute.tabTitle'),
    ).toBeInTheDocument();
  });
});
