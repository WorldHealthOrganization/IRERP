import { TestProvider } from '@/tests/component/TestProvider';
import ResearchTeamForm from '@pages/auth/protocols/forms/researchTeamForm';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { vi } from 'vitest';
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="research-team-fields">ResearchTeamFields</div>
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
    [{ path: '/', element: <ResearchTeamForm /> }],
    { initialEntries: ['/'] },
  );

  return render(
    <TestProvider>
      <RouterProvider router={router} />
    </TestProvider>,
  );
}
describe('ResearchTeamForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseInitializeComments.isLoading = false;
  });

  it('renders ResearchTeamFields and calls useProtocolId', () => {
    renderWithRouter();

    expect(screen.getByTestId('research-team-fields')).toBeInTheDocument();
    expect(mockUseProtocolId).toHaveBeenCalledTimes(1);
    expect(mockUseProtocolId).toHaveBeenCalledWith('research_team.protocol');
  });

  it('still renders when comments are initializing (isLoading=true)', () => {
    mockUseInitializeComments.isLoading = true;

    renderWithRouter();

    expect(screen.getByTestId('research-team-fields')).toBeInTheDocument();
    expect(mockUseProtocolId).toHaveBeenCalledWith('research_team.protocol');
  });
});
