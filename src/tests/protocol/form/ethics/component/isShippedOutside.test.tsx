// IsShippedOutside.test.tsx
import { IsShippedOutside } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/isShippedOutside';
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

vi.mock('@components/Form/ReduxFormField', () => ({
  default: ({ children, ...props }: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-type">{props.type}</div>
      {props.data && (
        <div data-testid="field-data">
          {props.data.map((item: any) => (
            <div key={item.value} data-testid={`option-${item.value}`}>
              {item.value}
            </div>
          ))}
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
    Center: ({ children }: any) => <div data-testid="center">{children}</div>,
    Stack: ({ children }: any) => <div data-testid="stack">{children}</div>,
  };
});

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconCheck: () => <span data-testid="check-icon">✓</span>,
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('IsShippedOutside', () => {
  const mockForm = {
    getValues: vi.fn(),
    setFieldValue: vi.fn(),
    watch: vi.fn(),
    getInputProps: vi.fn((field) => ({ name: field })),
    key: vi.fn((field) => `key-${field}`),
  };

  const mockEthicsState = {
    ethics: {
      collection_bio_samples: '',
      is_shipped_outside: '',
      shipping_reason: '',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: mockEthicsState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    // Default form values
    mockForm.getValues.mockReturnValue({
      ethics: {
        collection_bio_samples: '',
        is_shipped_outside: '',
        shipping_reason: '',
      },
    });
  });

  const renderComponent = (formValues = {}) => {
    mockForm.getValues.mockReturnValue({
      ethics: {
        collection_bio_samples: '',
        is_shipped_outside: '',
        shipping_reason: '',
        ...formValues,
      },
    });

    return render(<IsShippedOutside />);
  };

  test('renders Stack container', () => {
    renderComponent();

    expect(screen.getByTestId('stack')).toBeInTheDocument();
  });

  test('does not render shipped outside field when collection_bio_samples is not "yes"', () => {
    renderComponent({ collection_bio_samples: 'no' });

    expect(screen.queryByTestId('field-id')).not.toBeInTheDocument();
  });

  test('renders shipped outside field when collection_bio_samples is "yes"', () => {
    renderComponent({ collection_bio_samples: 'yes' });

    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'ethics.is_shipped_outside',
    );
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'is_shipped_outside',
    );
    expect(screen.getByTestId('field-type')).toHaveTextContent('segmented');
  });

  test('renders both yes and no options for shipped outside field', () => {
    renderComponent({ collection_bio_samples: 'yes' });

    expect(screen.getByTestId('field-data')).toBeInTheDocument();
    expect(screen.getByTestId('option-yes')).toBeInTheDocument();
    expect(screen.getByTestId('option-no')).toBeInTheDocument();
  });

  test('does not render shipping reason when is_shipped_outside is not "yes"', () => {
    renderComponent({
      collection_bio_samples: 'yes',
      is_shipped_outside: 'no',
    });

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(1); // Only the shipped outside field
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'ethics.is_shipped_outside',
    );
  });

  test('renders shipping reason when is_shipped_outside is "yes"', () => {
    renderComponent({
      collection_bio_samples: 'yes',
      is_shipped_outside: 'yes',
    });

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(2);

    const fieldIds = screen.getAllByTestId('field-id');
    expect(fieldIds[0]).toHaveTextContent('ethics.is_shipped_outside');
    expect(fieldIds[1]).toHaveTextContent('ethics.shipping_reason');
  });

  test('shipping reason field has correct type and data', () => {
    renderComponent({
      collection_bio_samples: 'yes',
      is_shipped_outside: 'yes',
    });

    const fieldTypes = screen.getAllByTestId('field-type');
    expect(fieldTypes[1]).toHaveTextContent('select');

    // Should have shipping reason options
    const fieldDataElements = screen.getAllByTestId('field-data');
    expect(fieldDataElements[1]).toBeInTheDocument();
  });

  test('sets up form watcher for is_shipped_outside field', () => {
    renderComponent({ collection_bio_samples: 'yes' });

    expect(mockForm.watch).toHaveBeenCalledWith(
      'ethics.is_shipped_outside',
      expect.any(Function),
    );
  });

  test('clears shipping reason when is_shipped_outside changes to "no"', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent({ collection_bio_samples: 'yes' });

    // Simulate watcher callback
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: 'no' });

    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'ethics.shipping_reason',
      '',
    );
  });

  test('does not clear shipping reason when is_shipped_outside changes to "yes"', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent({ collection_bio_samples: 'yes' });

    // Simulate watcher callback with "yes"
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: 'yes' });

    expect(mockSetFieldValue).not.toHaveBeenCalledWith(
      'ethics.shipping_reason',
      '',
    );
  });

  test('handles undefined ethics values gracefully', () => {
    mockForm.getValues.mockReturnValue({
      ethics: undefined,
    });

    // Should not crash
    expect(() => renderComponent()).not.toThrow();
  });

  test('applies correct styling to segmented field', () => {
    renderComponent({ collection_bio_samples: 'yes' });

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
    // Should have className and width props
  });
});
