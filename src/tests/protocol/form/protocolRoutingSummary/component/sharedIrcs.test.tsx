// SharedIRCs.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

const sharedIrcsSkeletonMock = () => <div data-testid="shared-ircs-skeleton" />;

vi.mock('./components/SharedIRCsSkeleton', () => ({
  __esModule: true,
  SharedIRCsSkeleton: sharedIrcsSkeletonMock,
}));

vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({
    t: (k: string) => k,
  }),
}));

let mockUseFetchReturn: any = null;
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: () => mockUseFetchReturn,
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useParams: () => ({ id: 'protocol-123' }),
  };
});

import SharedIRCs from '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents/SharedIRCs';
// ---- Tests ----
describe('SharedIRCs', () => {
  afterEach(() => {
    mockUseFetchReturn = null;
    vi.clearAllMocks();
  });

  function renderComponent() {
    return render(
      <TestProvider>
        <MemoryRouter>
          <SharedIRCs />
        </MemoryRouter>
      </TestProvider>,
    );
  }

  it('renders nothing when error or empty site_ircs', () => {
    mockUseFetchReturn = { isLoading: false, isError: true, data: undefined };
    renderComponent();
    expect(
      screen.queryByText(
        'protocols.steps.protocolRoutingSummary.sharedIRCs.title',
      ),
    ).toBeNull();

    mockUseFetchReturn = {
      isLoading: false,
      isError: false,
      data: { data: { site_ircs: [] } },
    };
    renderComponent();
    expect(
      screen.queryByText(
        'protocols.steps.protocolRoutingSummary.sharedIRCs.title',
      ),
    ).toBeNull();
  });

  it('renders shared IRC items when data present', () => {
    const items = [
      { name: 'Site A IRC', country: 'Nepal' },
      { name: 'Site B IRC', country: 'USA' },
    ];
    mockUseFetchReturn = {
      isLoading: false,
      isError: false,
      data: { data: { site_ircs: items } },
    };

    renderComponent();

    expect(
      screen.getByText(
        'protocols.steps.protocolRoutingSummary.sharedIRCs.title',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'protocols.steps.protocolRoutingSummary.sharedIRCs.desc',
      ),
    ).toBeInTheDocument();

    expect(screen.getByText('Site A IRC')).toBeInTheDocument();
    expect(screen.getByText('Nepal')).toBeInTheDocument();

    expect(screen.getByText('Site B IRC')).toBeInTheDocument();
    expect(screen.getByText('USA')).toBeInTheDocument();
  });
});
