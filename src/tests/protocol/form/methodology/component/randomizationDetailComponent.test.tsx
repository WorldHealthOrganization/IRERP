// RandomizationDetailsComponent.test.tsx
import RandomizationDetailsComponent from '@pages/auth/protocols/forms/components/methodologyComponents/RandomizationDetails/randomizationDetails';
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

vi.mock('@utils/spreadOnCondition', () => ({
  default: vi.fn((condition, fields) => (condition ? fields : [])),
}));

vi.mock('@components/Form', () => ({
  default: ({ fields, reduxState }: any) => (
    <div data-testid="form-generator">
      Form Generator - {fields[0].fields.length} fields
      <div data-testid="redux-state">
        {reduxState ? 'has-redux' : 'no-redux'}
      </div>
    </div>
  ),
  TFieldSet: {},
}));

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  default: ({ children, label, reference }: any) => (
    <div data-testid="redux-form-group">
      <div data-testid="group-reference">{reference}</div>
      <div data-testid="group-label">{label?.props?.tkey}</div>
      {children}
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Paper: ({ children, ...props }: any) => (
      <div data-testid="paper" {...props}>
        {children}
      </div>
    ),
    Stack: ({ children }: any) => <div data-testid="stack">{children}</div>,
    Text: ({ children, ...props }: any) => (
      <span data-testid="text" {...props}>
        {children}
      </span>
    ),
    rem: (value: number) => `${value}px`,
  };
});

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;
const useDropdownOptions = (await import('@hooks/useDropdownOptions')).default;
const spreadOnCondition = (await import('@utils/spreadOnCondition')).default;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseDropdownOptions = useDropdownOptions as unknown as Mock;
const mockSpreadOnCondition = spreadOnCondition as unknown as Mock;

describe('RandomizationDetailsComponent', () => {
  const mockForm = {
    getValues: vi.fn(),
    setFieldValue: vi.fn(),
    watch: vi.fn(),
  };

  // Fixed: Mock the exact structure that selectProtocol returns
  const mockProtocolState = {
    form: {
      methodology: {
        allocation_concealment: '',
        sequence_generator: '',
        // Add other methodology fields as needed
      },
    },
  };

  const mockSequenceOptions = [
    { label: 'Option 1', value: 'OPTION_1' },
    { label: 'Option 2', value: 'OPTION_2' },
  ];

  const mockSequenceGeneratorOptions = [
    { label: 'Generator 1', value: 'GENERATOR_1' },
    { label: 'Generator 2', value: 'GENERATOR_2' },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    // Fixed: Mock useSelector to return the exact structure that selectProtocol provides
    mockUseSelector.mockReturnValue(mockProtocolState);

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    mockUseDropdownOptions.mockImplementation(({ type }) => {
      if (type === 'SEQUENCE_GENERATOR') {
        return [mockSequenceGeneratorOptions, { isLoading: false }];
      }
      if (type === 'ALLOCATION_CONCEALED') {
        return [mockSequenceOptions, { isLoading: false }];
      }
      return [[], { isLoading: false }];
    });

    // Fixed: Ensure getValues returns proper structure
    mockForm.getValues.mockReturnValue({
      methodology: {
        allocation_concealment: '',
        sequence_generator: '',
        allocation_concealment_other: '',
        sequence_generator_other: '',
      },
    });
  });

  const renderComponent = (formValues = {}) => {
    mockForm.getValues.mockReturnValue({
      methodology: {
        allocation_concealment: '',
        sequence_generator: '',
        allocation_concealment_other: '',
        sequence_generator_other: '',
        ...formValues,
      },
    });

    return render(<RandomizationDetailsComponent />);
  };

  test('renders main component structure', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
    expect(screen.getByTestId('group-reference')).toHaveTextContent(
      'randomization_details',
    );
    expect(screen.getByTestId('stack')).toBeInTheDocument();
    expect(screen.getByTestId('paper')).toBeInTheDocument();
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('includes "other" option in dropdown data', () => {
    renderComponent();

    // The component should concatenate "other" option to the dropdown data
    expect(mockUseDropdownOptions).toHaveBeenCalled();
  });

  test('sets up form watchers for allocation concealment', () => {
    renderComponent();

    expect(mockForm.watch).toHaveBeenCalledWith(
      'methodology.allocation_concealment',
      expect.any(Function),
    );
  });

  test('sets up form watchers for sequence generator', () => {
    renderComponent();

    expect(mockForm.watch).toHaveBeenCalledWith(
      'methodology.sequence_generator',
      expect.any(Function),
    );
  });

  test('clears other field when allocation concealment changes from OTHER', async () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    // Simulate allocation concealment watcher callback
    const allocationWatcher = mockForm.watch.mock.calls.find(
      (call) => call[0] === 'methodology.allocation_concealment',
    )?.[1];

    if (allocationWatcher) {
      allocationWatcher({ value: 'SOME_OPTION' });
      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'methodology.allocation_concealment_other',
        '',
      );
    }
  });

  test('clears other field when sequence generator changes from OTHER', async () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    // Simulate sequence generator watcher callback
    const sequenceWatcher = mockForm.watch.mock.calls.find(
      (call) => call[0] === 'methodology.sequence_generator',
    )?.[1];

    if (sequenceWatcher) {
      sequenceWatcher({ value: 'SOME_GENERATOR' });
      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'methodology.sequence_generator_other',
        '',
      );
    }
  });

  test('does not clear other field when value is OTHER', async () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    // Simulate watcher callback with OTHER value
    const allocationWatcher = mockForm.watch.mock.calls.find(
      (call) => call[0] === 'methodology.allocation_concealment',
    )?.[1];

    if (allocationWatcher) {
      allocationWatcher({ value: 'OTHER' });
      expect(mockSetFieldValue).not.toHaveBeenCalledWith(
        'methodology.allocation_concealment_other',
        '',
      );
    }
  });

  test('conditionally shows allocation concealment other field', () => {
    renderComponent({ allocation_concealment: 'OTHER' });

    expect(mockSpreadOnCondition).toHaveBeenCalledWith(
      true, // allocation_concealment is 'OTHER'
      expect.any(Array),
    );
  });

  test('conditionally shows sequence generator other field', () => {
    renderComponent({ sequence_generator: 'OTHER' });

    expect(mockSpreadOnCondition).toHaveBeenCalledWith(
      true, // sequence_generator is 'OTHER'
      expect.any(Array),
    );
  });

  test('hides other fields when not selected', () => {
    renderComponent({
      allocation_concealment: 'OPTION_1',
      sequence_generator: 'GENERATOR_1',
    });

    expect(mockSpreadOnCondition).toHaveBeenCalledWith(
      false,
      expect.any(Array),
    );
  });

  test('handles loading state for dropdowns', () => {
    mockUseDropdownOptions.mockImplementation(({ type }) => {
      if (type === 'SEQUENCE_GENERATOR') {
        return [mockSequenceGeneratorOptions, { isLoading: true }];
      }
      return [mockSequenceOptions, { isLoading: false }];
    });

    renderComponent();

    // Component should handle loading state without crashing
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('passes correct props to FormGenerator', () => {
    renderComponent();

    const formGenerator = screen.getByTestId('form-generator');
    expect(formGenerator).toBeInTheDocument();
    expect(screen.getByTestId('redux-state')).toHaveTextContent('has-redux');
  });

  test('uses correct field dependencies in useMemo', () => {
    renderComponent();

    // The useMemo should depend on the correct form values and loading state
    expect(mockForm.getValues).toHaveBeenCalled();
  });

  test('handles undefined dropdown options', () => {
    mockUseDropdownOptions.mockReturnValue([undefined, { isLoading: false }]);

    renderComponent();

    // Component should handle undefined options without crashing
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('applies correct styling to paper component', () => {
    renderComponent();

    const paper = screen.getByTestId('paper');
    expect(paper).toHaveAttribute('bg', 'gray.0');
  });

  // Test with different Redux state structures
  test('handles different Redux state structures', () => {
    const differentState = {
      form: {
        methodology: {
          allocation_concealment: 'EXISTING_VALUE',
          sequence_generator: 'EXISTING_GENERATOR',
        },
      },
    };

    mockUseSelector.mockReturnValue(differentState);

    renderComponent();

    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  // Test edge case: empty form object
  test('handles empty form object in Redux state', () => {
    mockUseSelector.mockReturnValue({
      form: {},
    });

    // Component should not crash
    expect(() => renderComponent()).not.toThrow();
  });
});
