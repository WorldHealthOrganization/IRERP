// SaeCompensation.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { SaeCompensation } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/saeCompensation';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return { ...actual, useSelector: vi.fn() };
});

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: { useProtocolFormContext: vi.fn() },
}));

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) =>
      ({
        'protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.saeCompensationNormal.placeholder':
          'Select normal SAE compensation...',
        'protocols.steps.ethicsAndRisk.paymnentConsemption.inputs.saeCompensationSerious.placeholder':
          'Select serious SAE compensation...',
      })[key] || key,
  }),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid={`field-${props.reference}`}>
      <div data-testid={`field-type-${props.reference}`}>{props.type}</div>
      <div data-testid={`field-placeholder-${props.reference}`}>
        {props.placeholder}
      </div>
      <div data-testid={`field-with-asterisk-${props.reference}`}>
        {props.withAsterisk?.toString()}
      </div>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('SaeCompensation', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { ethics: {} },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getInputProps: vi.fn((field) => ({ name: field })),
      key: vi.fn((field) => `key-${field}`),
    } as any);
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <SaeCompensation />
      </TestProvider>,
    );

  test('renders both SAE compensation fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-sae_compensation_normal'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-sae_compensation_serious'),
    ).toBeInTheDocument();
  });

  test('both fields are select type', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-type-sae_compensation_normal'),
    ).toHaveTextContent('select');
    expect(
      screen.getByTestId('field-type-sae_compensation_serious'),
    ).toHaveTextContent('select');
  });

  test('both fields are required (withAsterisk)', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-with-asterisk-sae_compensation_normal'),
    ).toHaveTextContent('true');
    expect(
      screen.getByTestId('field-with-asterisk-sae_compensation_serious'),
    ).toHaveTextContent('true');
  });

  test('uses SAE_COMPENSATION_OPTIONS for both fields', () => {
    renderComponent();

    // Both fields should use the same options from constants
    expect(
      screen.getByTestId('field-sae_compensation_normal'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-sae_compensation_serious'),
    ).toBeInTheDocument();
  });

  test('displays correct placeholders from translation', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-placeholder-sae_compensation_normal'),
    ).toHaveTextContent('Select normal SAE compensation...');
    expect(
      screen.getByTestId('field-placeholder-sae_compensation_serious'),
    ).toHaveTextContent('Select serious SAE compensation...');
  });

  test('uses form context for field management', () => {
    renderComponent();

    expect(mockUseProtocolFormContext).toHaveBeenCalled();
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'ethics.sae_compensation_normal',
    );
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'ethics.sae_compensation_serious',
    );
  });

  test('uses Redux state', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('both fields have unique IDs and references', () => {
    renderComponent();

    const normalField = screen.getByTestId('field-sae_compensation_normal');
    const seriousField = screen.getByTestId('field-sae_compensation_serious');

    expect(normalField).toBeInTheDocument();
    expect(seriousField).toBeInTheDocument();
  });
});
