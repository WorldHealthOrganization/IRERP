import { MemoryRouter } from 'react-router-dom';
import AuthWrapper from '@/layouts/auth/auth.wrapper';
import { GET_STARTED_ROUTE } from '@/route-names';
import { TestProvider } from '@/tests/component/TestProvider';
import { useUserQuery } from '@hooks/useUserQuery';
import queryClient from '@libs/queryClient';
import { useLocalStorage } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { render, screen, waitFor } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

// Mock react-router-dom useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock other hooks and libs
vi.mock('@hooks/useUserQuery', () => ({
  useUserQuery: vi.fn(),
}));
vi.mock('@hooks/useMyIrcs', () => ({
  __esModule: true,
  default: vi.fn(() => ({ data: undefined, isLoading: false })),
}));
vi.mock('@mantine/hooks', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/hooks')>('@mantine/hooks');
  return {
    ...actual,
    useLocalStorage: vi.fn(),
  };
});
vi.mock('@mantine/notifications', () => ({
  notifications: { show: vi.fn() },
}));

// Partial mock for @libs/cax to keep setGlobalSetLogin export + default export mocked
vi.mock('@libs/cax', async () => {
  const actual = await vi.importActual<typeof import('@libs/cax')>('@libs/cax');
  return {
    ...actual,
    default: vi.fn(() => ({ get: vi.fn() })),
  };
});

describe('AuthWrapper', () => {
  const TestChildren = () => <div>Child Rendered</div>;

  beforeEach(() => {
    vi.clearAllMocks();
    (useLocalStorage as any).mockReturnValue(['mock-token', vi.fn()]);
  });

  test('shows loading overlay initially and renders children after completion check passes', async () => {
    (useUserQuery as any).mockReturnValue({ isError: false });

    const fetchQuerySpy = vi
      .spyOn(queryClient, 'fetchQuery')
      .mockResolvedValue({
        data: { data: { someKey: 'someValue' } },
      });

    render(
      <TestProvider>
        <MemoryRouter>
          <AuthWrapper>
            <TestChildren />
          </AuthWrapper>
        </MemoryRouter>
      </TestProvider>,
    );

    // Check loading overlay by CSS class (Mantine default)
    expect(
      document.querySelector('.mantine-LoadingOverlay-root'),
    ).toBeInTheDocument();

    // Wait for children to appear after loading finishes
    await waitFor(() => {
      expect(screen.getByText('Child Rendered')).toBeInTheDocument();
    });

    expect(fetchQuerySpy).toHaveBeenCalled();
  });

  // test('navigates to complete profile if profile is incomplete', async () => {
  //   (useUserQuery as any).mockReturnValue({ isError: false });

  //   const fetchQuerySpy = vi
  //     .spyOn(queryClient, 'fetchQuery')
  //     .mockResolvedValue({
  //       data: { data: null }, // triggers navigation
  //     });

  //   render(
  //     <TestProvider>
  //       <AuthWrapper>Child</AuthWrapper>
  //     </TestProvider>,
  //   );

  //   await waitFor(() => {
  //     expect(fetchQuerySpy).toHaveBeenCalled();
  //     expect(mockNavigate).toHaveBeenCalledWith(
  //       COMPLETE_PROFILE_ROUTE.replace(':step', 'personal-information'),
  //     );
  //   });
  // });

  test('handles 401 error and clears tokens', async () => {
    const removeItemSpy = vi.spyOn(
      Storage.prototype,
      'removeItem',
    ) as unknown as Mock;

    (useUserQuery as any).mockReturnValue({
      isError: true,
      error: { code: 401 },
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <AuthWrapper>Child</AuthWrapper>
        </MemoryRouter>
      </TestProvider>,
    );

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalled();
      expect(removeItemSpy).toHaveBeenCalledWith(__APP__.tokenKey);
      expect(removeItemSpy).toHaveBeenCalledWith(__APP__.refreshTokenKey);
      expect(mockNavigate).toHaveBeenCalledWith(GET_STARTED_ROUTE);
    });
  });

  test('navigates to get-started when accessToken is not available', async () => {
    (useUserQuery as any).mockReturnValue({ isError: false });
    (useLocalStorage as any).mockReturnValue(['', vi.fn()]);
    (vi.spyOn(queryClient, 'fetchQuery') as unknown as Mock).mockResolvedValue({
      data: { data: {} },
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <AuthWrapper>Child</AuthWrapper>
        </MemoryRouter>
      </TestProvider>,
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(GET_STARTED_ROUTE);
    });
  });
});
