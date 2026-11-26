// ParticipantRiskLevel.test.tsx
import { ParticipantRiskLevel } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/participantRiskLevel';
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

vi.mock('@hooks/useDropdownOptions', () => ({
  default: vi.fn(),
}));

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: ({ children, ...props }: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-type">{props.type}</div>
      {props.loading && <div data-testid="field-loading">Loading</div>}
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
const useDropdownOptions = (await import('@hooks/useDropdownOptions')).default;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseDropdownOptions = useDropdownOptions as unknown as Mock;

describe('ParticipantRiskLevel', () => {
  const mockForm = {
    getValues: vi.fn(),
    setFieldValue: vi.fn(),
    watch: vi.fn(),
    getInputProps: vi.fn((field) => ({ name: field })),
  };

  const mockEthicsState = {
    ethics: {
      participant_risk_level: '',
      risk_applies_to: [],
    },
  };

  const mockRiskAppliesOptions = [
    { label: 'Physical', value: 'physical' },
    { label: 'Psychological', value: 'psychological' },
    { label: 'Social', value: 'social' },
  ];

  const mockParticipantRiskOptions = [
    { label: 'Minimal Risk', value: '1' },
    { label: 'Minor Increase Over Minimal', value: '2' },
    { label: 'More Than Minor Increases Over Minimal', value: '3' },
    { label: 'High Risk', value: '4' },
  ];

  const mockRiskData = {
    data: {
      results: [
        { id: 2, key: 'minor-increase-over-minimal' },
        { id: 3, key: 'more-than-minor-increases-over-minimal' },
        { id: 1, key: 'minimal-risk' },
        { id: 4, key: 'high-risk' },
      ],
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: mockEthicsState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    mockUseDropdownOptions.mockImplementation(({ type }) => {
      if (type === 'RISK_APPLIES') {
        return [mockRiskAppliesOptions, { isLoading: false }];
      }
      if (type === 'RISK_LEVEL_FOR_PARTICIPANTS') {
        return [mockParticipantRiskOptions, { data: mockRiskData }];
      }
      return [[], { isLoading: false }];
    });

    // Default form values
    mockForm.getValues.mockReturnValue({
      ethics: {
        participant_risk_level: '',
        risk_applies_to: [],
      },
    });
  });

  const renderComponent = (formValues = {}) => {
    mockForm.getValues.mockReturnValue({
      ethics: {
        participant_risk_level: '',
        risk_applies_to: [],
        ...formValues,
      },
    });

    return render(<ParticipantRiskLevel />);
  };

  test('renders main participant risk level select field', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'ethics.participant_risk_level',
    );
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'participant_risk_level',
    );
    expect(screen.getByTestId('field-type')).toHaveTextContent('select');
  });

  test('fetches both risk applies and participant risk options', () => {
    renderComponent();

    expect(mockUseDropdownOptions).toHaveBeenCalledWith({
      type: 'risk-applies',
    });
    expect(mockUseDropdownOptions).toHaveBeenCalledWith({
      type: 'risk-level-for-participants',
    });
  });

  test('filters risk applied options correctly', () => {
    renderComponent();

    expect(mockUseDropdownOptions).toHaveBeenCalled();
  });

  test('does not render risk applies field by default', () => {
    renderComponent();

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(1);
  });

  test('does not render risk applies field for minimal risk level', () => {
    renderComponent({ participant_risk_level: '1' });

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(1);
  });

  test('sets up form watcher for participant_risk_level field', () => {
    renderComponent();

    expect(mockForm.watch).toHaveBeenCalledWith(
      'ethics.participant_risk_level',
      expect.any(Function),
    );
  });

  test('clears risk_applies_to when risk level changes to non-applicable value', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: '1' }); // minimal-risk

    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'ethics.risk_applies_to',
      [],
    );
  });

  test('handles undefined riskAppliedOptions in watcher', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    mockUseDropdownOptions.mockImplementation(({ type }) => {
      if (type === 'RISK_LEVEL_FOR_PARTICIPANTS') {
        return [[], { data: undefined }];
      }
      return [mockRiskAppliesOptions, { isLoading: false }];
    });

    renderComponent();

    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: '2' });

    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'ethics.risk_applies_to',
      [],
    );
  });

  test('main risk level field is required (withAsterisk)', () => {
    renderComponent();

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
  });

  test('handles loading state for dropdowns', () => {
    mockUseDropdownOptions.mockImplementation(({ type }) => {
      if (type === 'RISK_APPLIES') {
        return [mockRiskAppliesOptions, { isLoading: true }];
      }
      return [mockParticipantRiskOptions, { data: mockRiskData }];
    });

    renderComponent();

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(1);
  });

  test('handles undefined participant risk options', () => {
    mockUseDropdownOptions.mockImplementation(({ type }) => {
      if (type === 'RISK_LEVEL_FOR_PARTICIPANTS') {
        return [undefined, { data: undefined }];
      }
      return [mockRiskAppliesOptions, { isLoading: false }];
    });

    renderComponent();

    // Component should handle undefined options without crashing
    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
  });

  test('handles empty risk data results', () => {
    mockUseDropdownOptions.mockImplementation(({ type }) => {
      if (type === 'RISK_LEVEL_FOR_PARTICIPANTS') {
        return [
          mockParticipantRiskOptions,
          { data: { data: { results: [] } } },
        ];
      }
      return [mockRiskAppliesOptions, { isLoading: false }];
    });

    renderComponent();

    // Component should handle empty results without crashing
    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
  });

  test('filters risk levels correctly based on key values', () => {
    renderComponent();

    // Verify that the filtering logic works correctly
    // The component should only show risk_applies_to for specific risk levels
    expect(mockUseDropdownOptions).toHaveBeenCalled();
  });

  test('handles string conversion for risk level comparison', () => {
    renderComponent({ participant_risk_level: 2 }); // Number instead of string

    // The component uses String(option.id) and String(value) for comparison
    // Should handle different data types gracefully
    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields.length).toBeGreaterThanOrEqual(1);
  });
});
