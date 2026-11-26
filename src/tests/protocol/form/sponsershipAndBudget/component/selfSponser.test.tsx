// SelfSponsorBudget.test.tsx
import { IProtocolForm } from '@/interface/protocol.interface';
import { TestProvider } from '@/tests/component/TestProvider';
import { UseFormReturnType } from '@mantine/form';
import SelfSponsorBudget from '@pages/auth/protocols/forms/components/sponserAndBudgetComponents/commponents/selfSponsorBudget';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`form-element-${props.type}`}>{props.label}</div>
  ),
}));

vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock('../utils/currency.utils', () => ({
  getUniqueCurrencyOptions: vi.fn(() => [
    { value: 'USD', label: 'USD' },
    { value: 'EUR', label: 'EUR' },
  ]),
}));

describe('SelfSponsorBudget', () => {
  let mockForm: UseFormReturnType<IProtocolForm>;

  beforeEach(() => {
    mockForm = {
      getInputProps: vi.fn((key: string) => ({
        value: '',
        name: key,
        onChange: vi.fn(),
      })),
    } as unknown as UseFormReturnType<IProtocolForm>;
  });
  const renderComponent = () =>
    render(
      <TestProvider>
        <SelfSponsorBudget form={mockForm} />
      </TestProvider>,
    );

  it('renders currency amount form element with correct label', () => {
    renderComponent();
    const element = screen.getByTestId('form-element-currency-amount');
    expect(element).toBeInTheDocument();
    expect(element).toHaveTextContent(
      'protocols.steps.sponsorAndBudget.inputs.currency.label',
    );
  });

  it('calls form.getInputProps for total_budget and total_budget_currency', () => {
    renderComponent();
    expect(mockForm.getInputProps).toHaveBeenCalledWith(
      'sponsorship_budget.total_budget',
    );
    expect(mockForm.getInputProps).toHaveBeenCalledWith(
      'sponsorship_budget.total_budget_currency',
    );
  });
});
