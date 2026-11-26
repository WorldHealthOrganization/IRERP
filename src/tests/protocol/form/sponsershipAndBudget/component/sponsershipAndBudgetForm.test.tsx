import { TestProvider } from '@/tests/component/TestProvider';
import SponsorAndBudgetForm from '@pages/auth/protocols/forms/sponsorAndBudgetForm';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock(
  '@pages/auth/protocols/forms/components/sponserAndBudgetComponents',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="sponsor-and-budget-fields">SponserAndBudgetFields</div>
    ),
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

function renderWithRouter() {
  const router = createMemoryRouter(
    [{ path: '/', element: <SponsorAndBudgetForm /> }],
    { initialEntries: ['/'] },
  );

  return render(
    <TestProvider>
      <RouterProvider router={router} />
    </TestProvider>,
  );
}

describe('SponsorAndBudgetForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseInitializeComments.isLoading = false;
  });

  it('renders SponserAndBudgetFields and calls useProtocolId', () => {
    renderWithRouter();

    expect(screen.getByTestId('sponsor-and-budget-fields')).toBeInTheDocument();
    expect(mockUseProtocolId).toHaveBeenCalledTimes(1);
    expect(mockUseProtocolId).toHaveBeenCalledWith(
      'sponsorship_budget.protocol',
    );
  });

  it('still renders when comments are initializing (isLoading = true)', () => {
    mockUseInitializeComments.isLoading = true;

    renderWithRouter();

    expect(screen.getByTestId('sponsor-and-budget-fields')).toBeInTheDocument();

    expect(mockUseProtocolId).toHaveBeenCalledWith(
      'sponsorship_budget.protocol',
    );
  });
});
