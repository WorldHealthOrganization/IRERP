import { TestProvider } from '@/tests/component/TestProvider';
import ImplementationPlanForm from '@pages/auth/protocols/forms/implementationPlanForm';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { vi } from 'vitest';

// ------------------------
// Mocks
// ------------------------
vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="implementation-plan-fields">ImplementationPlan</div>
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

// ------------------------
// Tests
// ------------------------
describe('ImplementationPlanForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseInitializeComments.isLoading = false;
  });

  function renderWithRouter() {
    const router = createMemoryRouter(
      [{ path: '/', element: <ImplementationPlanForm /> }],
      { initialEntries: ['/'] },
    );

    return render(
      <TestProvider>
        <RouterProvider router={router} />
      </TestProvider>,
    );
  }

  it('renders ImplementationPlanFields and calls useProtocolId', () => {
    renderWithRouter();

    expect(
      screen.getByTestId('implementation-plan-fields'),
    ).toBeInTheDocument();
    expect(mockUseProtocolId).toHaveBeenCalledTimes(1);
    expect(mockUseProtocolId).toHaveBeenCalledWith(
      'implementation_plan.protocol',
    );
  });

  it('renders ImplementationPlanFields even while comments are initializing', () => {
    mockUseInitializeComments.isLoading = true;

    renderWithRouter();

    expect(
      screen.getByTestId('implementation-plan-fields'),
    ).toBeInTheDocument();
    expect(mockUseProtocolId).toHaveBeenCalledWith(
      'implementation_plan.protocol',
    );
  });
});
