import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useGlobalState from '@hooks/useGlobalState';
import VerifyUser from '@pages/verifyUser';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';
import { TestProvider } from './component/TestProvider';

// Mock hooks and components
vi.mock('@hooks/useFetch');
vi.mock('@hooks/useGlobalState');
vi.mock('@components/Translation');

// Proper mock for useSearchParams
const mockUseSearchParams = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useSearchParams: () => mockUseSearchParams(),
    useNavigate: vi.fn(),
  };
});

describe('VerifyUser', () => {
  const mockMutate = vi.fn();
  const mockSetLogin = vi.fn();
  const mockSetUser = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock useFetch
    (useFetch as Mock).mockReturnValue({
      mutate: mockMutate,
      isLoading: false,
    });

    // Mock useGlobalState
    (useGlobalState as Mock).mockReturnValue({
      setLogin: mockSetLogin,
      setUser: mockSetUser,
    });

    // Mock Translation
    (Translation as Mock).mockImplementation(({ tkey }) => <div>{tkey}</div>);

    // Default mock for useSearchParams
    mockUseSearchParams.mockReturnValue([new URLSearchParams(''), vi.fn()]);
  });
  const renderVerifyUser = () => {
    return render(
      <TestProvider>
        <MemoryRouter>
          <VerifyUser />
        </MemoryRouter>
      </TestProvider>,
    );
  };
  it('renders loading state correctly', () => {
    (useFetch as Mock).mockReturnValueOnce({
      mutate: mockMutate,
      isLoading: true,
    });

    mockUseSearchParams.mockReturnValueOnce([
      new URLSearchParams('?token=test-token'),
      vi.fn(),
    ]);

    renderVerifyUser();

    expect(screen.getByText('verifyToken.title')).toBeInTheDocument();
  });

  it('calls verify API when token exists', () => {
    mockUseSearchParams.mockReturnValueOnce([
      new URLSearchParams('?token=test-token'),
      vi.fn(),
    ]);

    renderVerifyUser();

    expect(mockMutate).toHaveBeenCalledWith({ token: 'test-token' });
  });
});
