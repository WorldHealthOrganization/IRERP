import { TestProvider } from '@/tests/component/TestProvider';
import MethodologyForm from '@pages/auth/protocols/forms/methodologyForm';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('@pages/auth/protocols/forms/components/methodologyComponents', () => ({
  __esModule: true,
  default: () => <div data-testid="methodology-fields">MethodologyFields</div>,
}));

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
    [{ path: '/', element: <MethodologyForm /> }],
    { initialEntries: ['/'] },
  );

  return render(
    <TestProvider>
      <RouterProvider router={router} />
    </TestProvider>,
  );
}

describe('MethodologyForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseInitializeComments.isLoading = false;
  });

  it('renders MethodologyFields and calls useProtocolId', () => {
    renderWithRouter();

    expect(screen.getByTestId('methodology-fields')).toBeInTheDocument();
    expect(mockUseProtocolId).toHaveBeenCalledTimes(1);
    expect(mockUseProtocolId).toHaveBeenCalledWith('methodology.protocol');
  });

  it('handles loading state correctly (isLoading=true)', () => {
    mockUseInitializeComments.isLoading = true;

    renderWithRouter();

    expect(screen.getByTestId('methodology-fields')).toBeInTheDocument();
    expect(mockUseProtocolId).toHaveBeenCalledWith('methodology.protocol');
  });
});
