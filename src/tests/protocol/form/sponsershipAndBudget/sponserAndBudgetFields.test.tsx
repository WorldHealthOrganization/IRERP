import { TestProvider } from '@/tests/component/TestProvider';
import SponserAndBudgetFields from '@pages/auth/protocols/forms/components/sponserAndBudgetComponents';
import { render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock(
  '@pages/auth/protocols/forms/components/sponserAndBudgetComponents/commponents/TotalBudgetBreakDownField',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="total-budget-breakdown">
        Total Budget Breakdown Component
      </div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/sponserAndBudgetComponents/selfSponsor',
  () => ({
    __esModule: true,
    SelfSponsorshipSection: ({ form, reduxState }: any) => (
      <div
        data-testid="self-sponsorship-section"
        data-form={form ? 'present' : 'missing'}
        data-redux={reduxState ? 'present' : 'missing'}
      >
        Self Sponsorship Section Component
      </div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/sponserAndBudgetComponents/hooks/useCalculatedBudget',
  () => ({
    __esModule: true,
    useCalculatedBudget: vi.fn(() => '$10,000.00'),
  }),
);

const mockSetFieldValue = vi.fn();
let currentGetValuesReturn = { sponsorship_budget: {} };
const mockGetValues = vi.fn(() => currentGetValuesReturn);
const mockGetInputProps = vi.fn(() => ({}));
const mockWatch = vi.fn();

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      watch: mockWatch,
      setFieldValue: mockSetFieldValue,
      getValues: mockGetValues,
      getInputProps: mockGetInputProps,
    }),
  },
}));

vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...actual,
    useSelector: vi.fn(() => ({ form: { sponsorship_budget: {} } })),
  };
});

const mockUseSelector = useSelector as unknown as Mock;
const renderComponent = () =>
  render(
    <TestProvider>
      <MemoryRouter>
        <SponserAndBudgetFields />
      </MemoryRouter>
    </TestProvider>,
  );

describe('SponserAndBudgetFields', () => {
  beforeEach(async () => {
    vi.clearAllMocks();

    currentGetValuesReturn = { sponsorship_budget: {} };
    mockGetValues.mockImplementation(() => currentGetValuesReturn);

    mockUseSelector.mockReturnValue({ form: { sponsorship_budget: {} } });

    const mod =
      await import('@pages/auth/protocols/forms/components/sponserAndBudgetComponents/hooks/useCalculatedBudget');
    (mod.useCalculatedBudget as unknown as Mock).mockReturnValue('$10,000.00');
  });

  test('renders the component successfully', () => {
    const { container } = renderComponent();
    expect(container).toBeInTheDocument();
  });

  test('renders title with correct translation key', () => {
    renderComponent();
    expect(
      screen.getByText('protocols.steps.sponsorAndBudget.title'),
    ).toBeInTheDocument();
  });

  test('renders description with correct translation key', () => {
    renderComponent();
    expect(
      screen.getByText('protocols.steps.sponsorAndBudget.desc'),
    ).toBeInTheDocument();
  });

  test('renders SelfSponsorshipSection component', () => {
    renderComponent();
    const selfSponsorshipSection = screen.getByTestId(
      'self-sponsorship-section',
    );
    expect(selfSponsorshipSection).toBeInTheDocument();
    expect(selfSponsorshipSection).toHaveTextContent(
      'Self Sponsorship Section Component',
    );
  });

  test('passes form prop to SelfSponsorshipSection', () => {
    renderComponent();
    const selfSponsorshipSection = screen.getByTestId(
      'self-sponsorship-section',
    );
    expect(selfSponsorshipSection).toHaveAttribute('data-form', 'present');
  });

  test('renders TotalBudgetBreakDownField component', () => {
    renderComponent();
    const budgetBreakdown = screen.getByTestId('total-budget-breakdown');
    expect(budgetBreakdown).toBeInTheDocument();
    expect(budgetBreakdown).toHaveTextContent(
      'Total Budget Breakdown Component',
    );
  });

  test('renders total budget label with correct translation key', () => {
    renderComponent();
    expect(
      screen.getByText('protocols.steps.sponsorAndBudget.totalBudget'),
    ).toBeInTheDocument();
  });

  test('displays calculated budget from useCalculatedBudget hook', () => {
    renderComponent();
    expect(screen.getByText('$10,000.00')).toBeInTheDocument();
  });

  test('calls useCalculatedBudget with form', async () => {
    const mod =
      await import('@pages/auth/protocols/forms/components/sponserAndBudgetComponents/hooks/useCalculatedBudget');
    renderComponent();

    expect(mod.useCalculatedBudget).toHaveBeenCalledWith(
      expect.objectContaining({
        watch: mockWatch,
        setFieldValue: mockSetFieldValue,
        getValues: mockGetValues,
      }),
    );
  });

  test('calls useSelector to get sponsorship_budget state', () => {
    renderComponent();
    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('displays different budget amounts from hook', async () => {
    const mod =
      await import('@pages/auth/protocols/forms/components/sponserAndBudgetComponents/hooks/useCalculatedBudget');
    (mod.useCalculatedBudget as unknown as Mock).mockReturnValue('$25,500.75');

    renderComponent();

    expect(screen.getByText('$25,500.75')).toBeInTheDocument();
    expect(screen.queryByText('$10,000.00')).not.toBeInTheDocument();
  });

  test('handles zero budget amount', async () => {
    const mod =
      await import('@pages/auth/protocols/forms/components/sponserAndBudgetComponents/hooks/useCalculatedBudget');
    (mod.useCalculatedBudget as unknown as Mock).mockReturnValue('$0.00');

    renderComponent();

    expect(screen.getByText('$0.00')).toBeInTheDocument();
  });

  test('handles custom sponsorship_budget state from useSelector', () => {
    mockUseSelector.mockReturnValue({
      form: {
        sponsorship_budget: {
          total: 50000,
          currency: 'USD',
          self_funded: true,
        },
      },
    });

    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
    expect(screen.getByTestId('self-sponsorship-section')).toBeInTheDocument();
    expect(screen.getByTestId('total-budget-breakdown')).toBeInTheDocument();
  });

  test('handles empty sponsorship_budget state gracefully', () => {
    mockUseSelector.mockReturnValue({
      form: { sponsorship_budget: {} },
    });

    renderComponent();

    expect(screen.getByTestId('self-sponsorship-section')).toBeInTheDocument();
    expect(screen.getByTestId('total-budget-breakdown')).toBeInTheDocument();
    expect(screen.getByText('$10,000.00')).toBeInTheDocument();
  });

  test('component structure has correct layout elements', () => {
    renderComponent();

    expect(
      screen.getByText('protocols.steps.sponsorAndBudget.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('protocols.steps.sponsorAndBudget.desc'),
    ).toBeInTheDocument();

    expect(screen.getByTestId('self-sponsorship-section')).toBeInTheDocument();
    expect(screen.getByTestId('total-budget-breakdown')).toBeInTheDocument();
  });

  test('useProtocolFormContext provides form methods', () => {
    renderComponent();
    expect(screen.getByTestId('self-sponsorship-section')).toHaveAttribute(
      'data-form',
      'present',
    );
  });

  test('passes reduxState to SelfSponsorshipSection', () => {
    const customBudgetState = {
      total: 100000,
      breakdown: { research: 50000, equipment: 50000 },
    };

    mockUseSelector.mockReturnValue({
      form: { sponsorship_budget: customBudgetState },
    });

    renderComponent();

    expect(screen.getByTestId('self-sponsorship-section')).toBeInTheDocument();
  });

  test('handles large budget amounts', async () => {
    const mod =
      await import('@pages/auth/protocols/forms/components/sponserAndBudgetComponents/hooks/useCalculatedBudget');
    (mod.useCalculatedBudget as unknown as Mock).mockReturnValue(
      '$1,234,567.89',
    );

    renderComponent();

    expect(screen.getByText('$1,234,567.89')).toBeInTheDocument();
  });

  test('handles negative budget amounts', async () => {
    const mod =
      await import('@pages/auth/protocols/forms/components/sponserAndBudgetComponents/hooks/useCalculatedBudget');
    (mod.useCalculatedBudget as unknown as Mock).mockReturnValue('-$500.00');

    renderComponent();

    expect(screen.getByText('-$500.00')).toBeInTheDocument();
  });
});
