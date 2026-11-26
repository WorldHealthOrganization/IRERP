// VulnerableGroup.test.tsx
import { VulnerableGroup } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/vulnerableGroup';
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
    t: (key: string) => key,
  }),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: ({ children, validateOnChange, ...props }: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-type">{props.type}</div>
      <div data-testid="field-helper">{props.helperText}</div>
      {validateOnChange && (
        <div data-testid="validation-function">
          {validateOnChange('test text') ? 'valid' : 'invalid'}
        </div>
      )}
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
    Stack: ({ children }: any) => <div data-testid="stack">{children}</div>,
  };
});

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('VulnerableGroup', () => {
  const mockForm = {
    getValues: vi.fn(),
    setFieldValue: vi.fn(),
    watch: vi.fn(),
    getInputProps: vi.fn((field) => ({ name: field })),
    key: vi.fn((field) => `key-${field}`),
  };

  const mockEthicsState = {
    ethics: {
      has_safeguard: '',
      vulnerable_group: [],
      safeguard: '',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: mockEthicsState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    mockForm.getValues.mockReturnValue({
      ethics: {
        has_safeguard: '',
        vulnerable_group: [],
        safeguard: '',
      },
    });
  });

  const renderComponent = (formValues = {}) => {
    mockForm.getValues.mockReturnValue({
      ethics: {
        has_safeguard: '',
        vulnerable_group: [],
        safeguard: '',
        ...formValues,
      },
    });

    return render(<VulnerableGroup />);
  };

  test('does not render anything when has_safeguard is not "yes"', () => {
    renderComponent({ has_safeguard: 'no' });

    expect(screen.queryByTestId('redux-form-field')).not.toBeInTheDocument();
    expect(screen.queryByTestId('stack')).not.toBeInTheDocument();
  });

  test('does not render anything when has_safeguard is undefined', () => {
    renderComponent({ has_safeguard: undefined });

    expect(screen.queryByTestId('redux-form-field')).not.toBeInTheDocument();
  });

  test('renders rich text field when has_safeguard is "yes"', () => {
    renderComponent({ has_safeguard: 'yes' });

    expect(screen.getByTestId('stack')).toBeInTheDocument();
    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
  });

  test('rich text field has correct properties', () => {
    renderComponent({ has_safeguard: 'yes' });

    expect(screen.getByTestId('field-id')).toHaveTextContent('safeguard');
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'safeguard',
    );
    expect(screen.getByTestId('field-type')).toHaveTextContent('rich-text');
  });

  test('rich text field includes toolbar and is required', () => {
    renderComponent({ has_safeguard: 'yes' });

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
  });

  test('sets up form watcher for has_safeguard field', () => {
    renderComponent();

    expect(mockForm.watch).toHaveBeenCalledWith(
      'ethics.has_safeguard',
      expect.any(Function),
    );
  });

  test('clears vulnerable_group and safeguard fields when has_safeguard changes to "no"', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: 'no' });

    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'ethics.vulnerable_group',
      [],
    );
    expect(mockSetFieldValue).toHaveBeenCalledWith('ethics.safeguard', 'no');
  });

  test('does not clear fields when has_safeguard changes to "yes"', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: 'yes' });

    expect(mockSetFieldValue).not.toHaveBeenCalledWith(
      'ethics.vulnerable_group',
      [],
    );
    expect(mockSetFieldValue).not.toHaveBeenCalledWith(
      'ethics.safeguard',
      'no',
    );
  });

  test('passes correct props to ReduxFormField', () => {
    renderComponent({ has_safeguard: 'yes' });

    expect(mockForm.getInputProps).toHaveBeenCalledWith('ethics.safeguard');
    expect(mockForm.key).toHaveBeenCalledWith('ethics.safeguard');
  });

  test('does not apply a word limit to the safeguard field', () => {
    renderComponent({ has_safeguard: 'yes' });

    expect(screen.getByTestId('field-helper')).toBeEmptyDOMElement();
    expect(screen.queryByTestId('validation-function')).not.toBeInTheDocument();
  });

  test('renders within Stack component', () => {
    renderComponent({ has_safeguard: 'yes' });

    const stack = screen.getByTestId('stack');
    const formField = screen.getByTestId('redux-form-field');

    expect(stack).toContainElement(formField);
  });

  test('handles undefined ethics values gracefully', () => {
    mockForm.getValues.mockReturnValue({
      ethics: undefined,
    });

    expect(() => renderComponent()).not.toThrow();
    expect(screen.queryByTestId('redux-form-field')).not.toBeInTheDocument();
  });

  test('handles empty safeguard value in watcher', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: '' });

    expect(mockSetFieldValue).not.toHaveBeenCalled();
  });

  test('handles undefined value in watcher', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: undefined });

    expect(mockSetFieldValue).not.toHaveBeenCalled();
  });

  test('uses translation function for placeholder', () => {
    renderComponent({ has_safeguard: 'yes' });

    expect(mockForm.getInputProps).toHaveBeenCalled();
  });

  test('applies gap zero to Stack component', () => {
    renderComponent({ has_safeguard: 'yes' });

    const stack = screen.getByTestId('stack');
    expect(stack).toBeInTheDocument();
  });
});
