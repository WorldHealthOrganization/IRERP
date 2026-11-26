import { TestProvider } from '@/tests/component/TestProvider';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import { useUserQuery } from '@hooks/useUserQuery';
import EditProfile from '@pages/auth/users/completeProfile/editProfile';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
// vi.mock('react-redux', () => ({
//   useDispatch: vi.fn(() => vi.fn()),
// }));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

vi.mock('@hooks/useUserQuery', () => ({
  useUserQuery: vi.fn(() => ({
    isLoading: false,
    data: { data: { id: 'user-123' } },
  })),
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: vi.fn(() => ({
    settings: { erc_name: 'Test IRC' },
  })),
}));

// Fixed mock with default export
vi.mock('@hooks/usePreAuthLayout', () => ({
  default: vi.fn(() => ({
    setFooterRightContent: vi.fn(),
  })),
}));

vi.mock('@layouts/auth/auth.layout', () => ({
  useAuthLayout: vi.fn((cb) => cb({ navbar: { width: 300 } })),
}));

vi.mock('./utils/completeProfileFormHandler', () => ({
  initializeCompleteProfileForm: vi.fn(() => Promise.resolve()),
}));

vi.mock('./components/ProfileForm', () => ({
  default: vi.fn(() => <div>Profile Form Mock</div>),
}));

describe('EditProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderEditProfile = (step = 'personal-information') => {
    render(
      <TestProvider>
        <MemoryRouter initialEntries={[`/edit-profile/${step}`]}>
          <Routes>
            <Route path="/edit-profile/:step" element={<EditProfile />} />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders loading state when user data is loading', () => {
    (useUserQuery as unknown as Mock).mockReturnValueOnce({
      isLoading: true,
      data: undefined,
    } as any);

    renderEditProfile();
    expect(screen.queryByText('Profile Form Mock')).toBeNull();
  });

  test('displays correct navigation links', async () => {
    renderEditProfile();

    expect(
      await screen.findByText(/completeProfile.steps.personalInfo.title/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/completeProfile.steps.professionalInfo.title/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/completeProfile.steps.educationAndExpertise.title/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Test IRC Membership/i)).toBeInTheDocument();
    expect(
      screen.getByText(/completeProfile.steps.bankDetails.title/i).closest('a'),
    ).toHaveAttribute('href', '/edit-profile/bank-details');
  });

  test('highlights active step in navigation', async () => {
    renderEditProfile('professional-information');

    const personalLink = await screen.findByText(
      /completeProfile.steps.personalInfo.title/i,
    );
    const professionalLink = screen.getByText(
      /completeProfile.steps.professionalInfo.title/i,
    );

    expect(personalLink).toHaveStyle('text-decoration: none');
    expect(professionalLink).toHaveStyle('text-decoration: underline');
  });

  test('sets footer content on mount', async () => {
    const mockSetFooter = vi.fn();
    (usePreAuthLayout as unknown as Mock).mockImplementation(() => ({
      setFooterRightContent: mockSetFooter,
    }));

    renderEditProfile();

    await waitFor(() => {
      expect(mockSetFooter).toHaveBeenCalled();
    });
  });
});
