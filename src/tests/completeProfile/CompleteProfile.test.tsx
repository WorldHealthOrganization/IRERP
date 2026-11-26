import { COMPLETE_PROFILE_ROUTE } from '@/route-names';
import CompleteProfile from '@pages/auth/users/completeProfile';

import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// Mock the step components
vi.mock('@pages/auth/users/completeProfile/personalInformation', () => ({
  default: () => <div>Personal Information Form</div>,
}));

vi.mock('@pages/auth/users/completeProfile/professionalInformation', () => ({
  default: () => <div>Professional Information Form</div>,
}));

vi.mock('@pages/auth/users/completeProfile/educationAndExpertise', () => ({
  default: () => <div>Education and Expertise Form</div>,
}));

vi.mock('@pages/auth/users/completeProfile/bankDetails', () => ({
  default: () => <div>Bank Details Form</div>,
}));

// Mock the Translation component
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <div>{tkey}</div>,
}));

// Mock the usePreAuthLayout hook
vi.mock('@hooks/usePreAuthLayout', () => ({
  default: () => ({
    setFooterRightContent: vi.fn(),
  }),
}));

// Mock the user profile query option

vi.mock('@/layouts/auth/auth.wrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  userProfileQueryOption: vi.fn(() => ({
    queryKey: ['userProfile'],
    queryFn: () => Promise.resolve({ data: { name: 'John Doe' } }),
  })),
}));

describe('CompleteProfile Component', () => {
  beforeAll(() => {
    // Fix ResizeObserver error
    global.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  // Utility function to render CompleteProfile with routing
  const renderCompleteProfile = (step: string) => {
    const router = createMemoryRouter(
      [
        {
          path: COMPLETE_PROFILE_ROUTE,
          element: <CompleteProfile />,
        },
      ],
      { initialEntries: [`/complete-profile/${step}`] },
    );

    return render(
      <TestProvider>
        <RouterProvider router={router} />
      </TestProvider>,
    );
  };

  test('renders Personal Information Form for step "personal-information"', async () => {
    renderCompleteProfile('personal-information');

    expect(
      await screen.findByText('completeProfile.title'),
    ).toBeInTheDocument();
  });

  test('renders Professional Information Form for step "professional-information"', async () => {
    renderCompleteProfile('professional-information');

    expect(
      await screen.findByText('Professional Information Form'),
    ).toBeInTheDocument();
  });

  test('renders Education and Expertise Form for step "education-and-expertise"', async () => {
    renderCompleteProfile('education-and-expertise');

    expect(
      await screen.findByText('Education and Expertise Form'),
    ).toBeInTheDocument();
  });

  test('displays the correct stepper state for each step', async () => {
    renderCompleteProfile('professional-information');

    await waitFor(() => {
      expect(
        screen.getByText('completeProfile.steps.personalInfo.title'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('completeProfile.steps.professionalInfo.title'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('completeProfile.steps.educationAndExpertise.title'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('completeProfile.steps.bankDetails.title'),
      ).toBeInTheDocument();
    });
  });

  test('renders Bank Details Form for step "bank-details"', async () => {
    renderCompleteProfile('bank-details');

    expect(await screen.findByText('Bank Details Form')).toBeInTheDocument();
  });
});
