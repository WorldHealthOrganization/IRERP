import { IResponse } from '@/interface/api.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import { TUser } from '@/validations/user.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import { useUserQuery } from '@hooks/useUserQuery';
import { AppShell } from '@mantine/core';
import UserProfile from '@pages/auth/users/profile';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  MemoryRouter,
  Route,
  Routes,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
// Mock all dependencies
vi.mock('@/layouts/auth/auth.layout');
vi.mock('@hooks/useUserQuery');
vi.mock('@hooks/useFetch');
vi.mock('@hooks/useAppSettings');
vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual<typeof import('react-router-dom')>(
    'react-router-dom',
  )),
  useSearchParams: vi.fn(),
  useNavigate: vi.fn(),
}));

// Mock child components
vi.mock('@components/DownloadCV', () => ({
  default: ({ children }: { children: any }) => children({ loading: false }),
}));
vi.mock('@components/profile/viewProfile', () => ({
  default: () => <div>ProfileAvatar</div>,
}));
vi.mock('@components/Translation');
vi.mock('@pages/auth/users/profile/personalDetail', () => ({
  default: () => <div data-testid="personal-detail" />,
}));
vi.mock('@pages/auth/users/profile/professionalInfo', () => ({
  default: () => <div data-testid="professional-info" />,
}));
vi.mock('@pages/auth/users/profile/educationExpertise', () => ({
  default: () => <div data-testid="education-expertise" />,
}));
vi.mock('@pages/auth/users/completeProfile/ircMembership', () => ({
  default: () => <div data-testid="irc-membership" />,
}));

const mockUseAuthLayout = useAuthLayout as unknown as Mock;
const mockUseUserQuery = useUserQuery as unknown as Mock;
const mockUseFetch = useFetch as unknown as Mock;
const mockUsePlatformSettings = usePlatformSettings as unknown as Mock;
const mockUseSearchParams = useSearchParams as unknown as Mock;
const mockUseNavigate = useNavigate as unknown as Mock;

const mockUserData = {
  data: {
    id: '1',
    first_name: 'John',
    middle_name: 'D',
    last_name: 'Doe',
    date_joined: '2023-01-01',
    image: 'image-url',
    email: 'john.doe@example.com',
    phone_number: '1234567890',
    address: '123 Main St',
  },
  success: true,
} as unknown as IResponse<TUser>;

beforeEach(() => {
  mockUseAuthLayout.mockImplementation((fn) => fn({ navbar: { width: 300 } }));
  mockUseUserQuery.mockReturnValue({
    data: mockUserData,
    isLoading: false,
    isError: false,
  });
  mockUseFetch.mockReturnValue({
    data: mockUserData,
    isLoading: false,
    isError: false,
  });
  mockUsePlatformSettings.mockReturnValue({
    settings: { erc_name: 'IRC' },
    isLoading: false,
  });
  mockUseSearchParams.mockReturnValue([new URLSearchParams(''), vi.fn()]);
  mockUseNavigate.mockReturnValue(vi.fn());
});

afterEach(() => {
  vi.clearAllMocks();
});

const renderComponent = (searchParams = '') => {
  return render(
    <TestProvider>
      <AppShell>
        <MemoryRouter initialEntries={[`/profile?${searchParams}`]}>
          <Routes>
            <Route path="/profile" element={<UserProfile />} />
          </Routes>
        </MemoryRouter>
      </AppShell>
      ,
    </TestProvider>,
  );
};
describe('UserProfile', () => {
  it('renders loading state', () => {
    mockUseFetch.mockReturnValue({
      isLoading: true,
      data: undefined,
      isError: false,
    });
    mockUseUserQuery.mockReturnValue({
      isLoading: true,
      data: undefined,
      isError: false,
    });

    renderComponent();

    // Option 1: Find by test ID (recommended)
    expect(screen.getByTestId('loading-indicator')).toBeInTheDocument();

    // Option 2: Find by class if you can't add test ID
    // expect(document.querySelector('.mantine-Loader-root')).toBeInTheDocument();
  });

  it('renders profile for specific user when ID provided', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('id=2'), vi.fn()]);
    renderComponent('id=2');

    expect(mockUseFetch).toHaveBeenCalledWith('/profiles/2', 'get', {
      enabled: true,
    });
  });

  it('displays edit button for own profile', () => {
    renderComponent();
    expect(screen.getByLabelText('Edit profile')).toBeInTheDocument();
  });

  it('hides edit button for other users profiles', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('id=2'), vi.fn()]);
    renderComponent('id=2');
    expect(screen.queryByLabelText('Edit profile')).not.toBeInTheDocument();
  });

  it('displays navigation sections', () => {
    renderComponent();

    // Test each section with flexible text matching
    const sections = [
      { key: 'personal_details', text: 'Personal Details' },
      { key: 'professional_info', text: 'Professional Info' },
      { key: 'education_expertise', text: 'Education & Expertise' },
      { key: 'irc_membership', text: 'IRC Membership' },
    ];
    sections.forEach(({ key }) => {
      expect(screen.getByTestId(`nav-section-${key}`)).toBeInTheDocument();
    });
  });

  it('handles back button click for own profile', async () => {
    // Create a fresh mock for each test
    const mockNavigate = vi.fn();
    (useNavigate as unknown as Mock).mockReturnValue(mockNavigate);

    // Render with no search params (own profile)
    mockUseSearchParams.mockReturnValue([new URLSearchParams(''), vi.fn()]);
    renderComponent();

    // Click the back button
    await userEvent.click(screen.getByText('Back'));

    // Verify navigation
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/auth/dashboard');
  });

  it('handles back button click when viewing other profile', async () => {
    // 1. Create a fresh mock for each test
    const mockNavigate = vi.fn();
    (useNavigate as unknown as Mock).mockReturnValue(mockNavigate);

    // 2. Set up search params to simulate viewing another profile
    mockUseSearchParams.mockReturnValue([
      new URLSearchParams('id=2'),
      vi.fn(), // mock setSearchParams if needed
    ]);

    // 3. Render the component
    renderComponent();

    // 4. Verify the back button exists
    const backButton = screen.getByRole('button', { name: /back/i });
    expect(backButton).toBeInTheDocument();

    // 5. Simulate click
    await userEvent.click(backButton);

    // 6. Verify navigation
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith(-1); // -1 means "go back"
  });

  it('shows bank details section on own profile', () => {
    renderComponent();
    expect(screen.getByTestId('nav-section-bank_details')).toBeInTheDocument();
    expect(mockUseFetch).toHaveBeenCalledWith(
      '/profiles/bank-details/',
      'get',
      {
        enabled: true,
        retry: false,
      },
    );
  });

  it('hides bank details on other profiles for users without access', () => {
    mockUseSearchParams.mockReturnValue([new URLSearchParams('id=2'), vi.fn()]);
    renderComponent('id=2');
    expect(
      screen.queryByTestId('nav-section-bank_details'),
    ).not.toBeInTheDocument();
    expect(mockUseFetch).toHaveBeenCalledWith(
      '/profiles/2/bank-details/',
      'get',
      {
        enabled: false,
        retry: false,
      },
    );
  });

  it('shows bank details on other profiles for secretary/account users', () => {
    mockUseUserQuery.mockReturnValue({
      data: {
        ...mockUserData,
        data: { ...mockUserData.data, can_view_bank_details: true },
      },
      isLoading: false,
      isError: false,
    });
    mockUseSearchParams.mockReturnValue([new URLSearchParams('id=2'), vi.fn()]);
    renderComponent('id=2');
    expect(screen.getByTestId('nav-section-bank_details')).toBeInTheDocument();
    expect(mockUseFetch).toHaveBeenCalledWith(
      '/profiles/2/bank-details/',
      'get',
      {
        enabled: true,
        retry: false,
      },
    );
  });

  it('hides bank details when the API denies access (not a reviewer of their IRC)', () => {
    mockUseUserQuery.mockReturnValue({
      data: {
        ...mockUserData,
        data: { ...mockUserData.data, can_view_bank_details: true },
      },
      isLoading: false,
      isError: false,
    });
    mockUseFetch.mockImplementation(((url: string) =>
      url === '/profiles/2/bank-details/'
        ? { data: undefined, isLoading: false, isError: true }
        : {
            data: mockUserData,
            isLoading: false,
            isError: false,
          }) as any);
    mockUseSearchParams.mockReturnValue([new URLSearchParams('id=2'), vi.fn()]);
    renderComponent('id=2');
    expect(
      screen.queryByTestId('nav-section-bank_details'),
    ).not.toBeInTheDocument();
  });
});
beforeAll(() => {
  // vitest 4: a vi.fn() with an arrow implementation cannot be called with
  // `new`, so stub the observer with a class.
  global.IntersectionObserver = class {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  } as unknown as typeof IntersectionObserver;
});
