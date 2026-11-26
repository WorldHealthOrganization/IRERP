// ConfirmEthicalComplianceFields.test.tsx
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import ConfirmEthicalComplianceFields from '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents/ConfirmEthicalComplianceFields';

// Mock dependencies
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
  };
});

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: {
    useProtocolFormContext: vi.fn(),
  },
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => (
    <span data-testid="translation">{tkey}</span>
  ),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-label">{props.label}</div>
      <div data-testid="field-description">{props.description}</div>
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-type">{props.type}</div>
      <div data-testid="field-redux-state">
        {JSON.stringify(props.reduxState)}
      </div>
    </div>
  ),
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('ConfirmEthicalComplianceFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default mocks
    mockUseSelector.mockReturnValue({
      form: {
        routing: {
          confirm_ethical_compliance: false,
        },
      },
    });

    mockUseProtocolFormContext.mockReturnValue({
      setFieldValue: vi.fn(),
      getInputProps: vi.fn(() => ({
        checked: false,
        onChange: vi.fn(),
      })),
    });
  });

  const renderComponent = () => {
    return render(
      <TestProvider>
        <ConfirmEthicalComplianceFields />
      </TestProvider>,
    );
  };

  test('renders without crashing', () => {
    renderComponent();
    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
  });

  test('displays correct label translation', () => {
    renderComponent();
    const label = screen.getByTestId('field-label');
    expect(label).toHaveTextContent(
      'protocols.steps.protocolRoutingSummary.inputs.ethicsReview.label',
    );
  });

  test('displays correct description translation', () => {
    renderComponent();
    const description = screen.getByTestId('field-description');
    expect(description).toHaveTextContent(
      'protocols.steps.protocolRoutingSummary.inputs.ethicsReview.desc',
    );
  });

  test('has correct field ID', () => {
    renderComponent();
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'confirm_ethical_compliance',
    );
  });

  test('has correct field reference', () => {
    renderComponent();
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'confirm_ethical_compliance',
    );
  });

  test('has correct field type as switch', () => {
    renderComponent();
    expect(screen.getByTestId('field-type')).toHaveTextContent('switch');
  });

  test('passes redux state correctly', () => {
    renderComponent();
    expect(screen.getByTestId('field-redux-state')).toHaveTextContent('false');
  });

  test('uses useSelector with correct selector', () => {
    renderComponent();
    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('uses form context correctly', () => {
    renderComponent();
    expect(mockUseProtocolFormContext).toHaveBeenCalled();
  });

  test('calls getInputProps with correct field name and options', () => {
    renderComponent();
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'routing.confirm_ethical_compliance',
      { type: 'checkbox' },
    );
  });

  test('sets initial field value to false on mount', () => {
    const setFieldValueMock = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      setFieldValue: setFieldValueMock,
      getInputProps: vi.fn(() => ({
        checked: false,
        onChange: vi.fn(),
      })),
    });

    renderComponent();

    expect(setFieldValueMock).toHaveBeenCalledWith(
      'routing.confirm_ethical_compliance',
      false,
    );
  });

  test('handles different redux state values', () => {
    mockUseSelector.mockReturnValue({
      form: {
        routing: {
          confirm_ethical_compliance: true,
        },
      },
    });

    renderComponent();

    expect(screen.getByTestId('field-redux-state')).toHaveTextContent('true');
  });

  test('uses Translation components for label and description', () => {
    renderComponent();

    const translations = screen.getAllByTestId('translation');
    expect(translations).toHaveLength(2);

    const labelTexts = translations.map((t) => t.textContent);
    expect(labelTexts).toContain(
      'protocols.steps.protocolRoutingSummary.inputs.ethicsReview.label',
    );
    expect(labelTexts).toContain(
      'protocols.steps.protocolRoutingSummary.inputs.ethicsReview.desc',
    );
  });
});
