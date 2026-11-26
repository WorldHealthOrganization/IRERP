import { TestProvider } from '@/tests/component/TestProvider';
import ProtocolRoutingSummaryForm from '@pages/auth/protocols/forms/protocolRoutingSummaryForm';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('@pages/auth/protocols/hooks/useProtocolId', () => ({
  default: vi.fn(), // mock here, no top-level variable
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    ScrollRestoration: () => <div data-testid="scroll-restoration" />,
  };
});

vi.mock(
  '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents',
  () => ({
    __esModule: true,
    default: () => <div data-testid="protocol-routing-summary-fields" />,
  }),
);

describe('ProtocolRoutingSummaryForm', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <ProtocolRoutingSummaryForm />
        </MemoryRouter>
      </TestProvider>,
    );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders ScrollRestoration', () => {
    renderComponent();
    expect(
      document.querySelector('[data-testid="scroll-restoration"]'),
    ).toBeInTheDocument();
  });

  test('renders ProtocolRoutingSummaryFields', () => {
    renderComponent();
    expect(
      document.querySelector('[data-testid="protocol-routing-summary-fields"]'),
    ).toBeInTheDocument();
  });
});
