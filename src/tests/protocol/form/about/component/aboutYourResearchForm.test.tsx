// AboutYourResearchForm.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    ScrollRestoration: () => null,
  };
});

import AboutYourResearchForm from '@pages/auth/protocols/forms/aboutYourResearchForm';

vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents',
  () => ({
    __esModule: true,
    default: () => <div data-testid="about-your-research-fields">About</div>,
  }),
);

const mockUseInitializeComments = { isLoading: false };
vi.mock('@hooks/comments/useInitializeComments', () => ({
  useInitializeComments: vi.fn(() => mockUseInitializeComments),
}));

const mockUseProtocolId = vi.fn();
vi.mock('@pages/auth/protocols/hooks/useProtocolId', () => ({
  __esModule: true,
  default: (...args: any[]) => mockUseProtocolId(...args),
}));

describe('AboutYourResearchForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseInitializeComments.isLoading = false; // default
    mockUseProtocolId.mockClear();
  });

  it('does not render the content while comments are initializing (isLoading=true)', () => {
    mockUseInitializeComments.isLoading = true;

    const { container } = render(
      <TestProvider>
        <MemoryRouter>
          <AboutYourResearchForm />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(
      container.querySelector('[data-testid="about-your-research-fields"]'),
    ).toBeNull();

    expect(mockUseProtocolId).toHaveBeenCalledWith('about.id', {
      isFirstPage: true,
    });
  });

  it('renders AboutYourResearchFields when not loading and calls useProtocolId', () => {
    mockUseInitializeComments.isLoading = false;

    render(
      <TestProvider>
        <MemoryRouter>
          <AboutYourResearchForm />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(
      screen.getByTestId('about-your-research-fields'),
    ).toBeInTheDocument();

    expect(mockUseProtocolId).toHaveBeenCalledTimes(1);
    expect(mockUseProtocolId).toHaveBeenCalledWith('about.id', {
      isFirstPage: true,
    });
  });
});
