import { TestProvider } from '@/tests/component/TestProvider';
import { AppShell } from '@mantine/core';
import ProfileForm, {
  ProfileFormProps,
} from '@pages/auth/users/completeProfile/components/ProfileForm';
import { render, screen } from '@testing-library/react';
import * as reactRedux from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// 🔁 Mock useSelector using Vitest
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
  };
});

// Mock the lazy components to simple components with identifiable text
vi.mock('@/pages/auth/users/completeProfile/personalInformation', () => ({
  PersonalInformationEditForm: () => <div>Personal Information Component</div>,
}));

vi.mock('@/pages/auth/users/completeProfile/professionalInformation', () => ({
  ProfessionalInformationEditForm: () => (
    <div>Professional Information Component</div>
  ),
}));

vi.mock('@/pages/auth/users/completeProfile/educationAndExpertise', () => ({
  EducationAndExpertiseEditForm: () => (
    <div>Education And Expertise Component</div>
  ),
}));
vi.mock('@/pages/auth/users/completeProfile/bankDetails', () => ({
  BankDetailsEditForm: () => <div>Bank Details Component</div>,
}));
vi.mock('@pages/auth/users/completeProfile/ircMembership', () => ({
  __esModule: true,
  default: () => <div>IRC Membership Component</div>,
}));

describe('ProfileForm Component', () => {
  const mockUseSelector = reactRedux.useSelector as unknown as ReturnType<
    typeof vi.fn
  >;

  const renderProfileForm = (props: Partial<ProfileFormProps> = {}) => {
    const defaultProps: ProfileFormProps = {
      step: 'personal-information',
      loading: false,
      settings: {},
      ...props,
    };

    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <ProfileForm {...defaultProps} />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  beforeEach(() => {
    mockUseSelector.mockReturnValue(false); // Default: not loading from Redux
  });

  test('renders skeletons when `loading` is true', async () => {
    renderProfileForm({ loading: true });

    const skeletons = await screen.findAllByTestId('profile-skeleton');
    expect(skeletons.length).toBeGreaterThan(5); // Adjust based on how many are in loader
  });

  test('renders skeletons when Redux `isUserFormLoading` is true', async () => {
    mockUseSelector.mockReturnValue(true);

    renderProfileForm({ loading: false });

    const skeletons = await screen.findAllByTestId('profile-skeleton');
    expect(skeletons.length).toBeGreaterThan(5);
  });

  test('renders PersonalInformationEditForm when step is personal-information', async () => {
    renderProfileForm({ step: 'personal-information' });

    expect(
      await screen.findByText(/personal information component/i),
    ).toBeInTheDocument();
  });
  test('renders PersonalInformationEditForm when step is professional-information', async () => {
    renderProfileForm({ step: 'professional-information' });

    expect(
      await screen.findByText(/professional information component/i),
    ).toBeInTheDocument();
  });

  test('renders EducationAndExpertiseEditForm when step is education-and-expertise', async () => {
    renderProfileForm({ step: 'education-and-expertise' });

    expect(await screen.findByText(/education/i)).toBeInTheDocument();
  });

  test('renders IRC Membership component when step is irc-membership', async () => {
    renderProfileForm({ step: 'irc-membership' });
    expect(
      await screen.findByText(/irc membership component/i),
    ).toBeInTheDocument();
  });

  test('renders BankDetailsEditForm when step is bank-details', async () => {
    renderProfileForm({ step: 'bank-details' });
    expect(
      await screen.findByText(/bank details component/i),
    ).toBeInTheDocument();
  });
});
