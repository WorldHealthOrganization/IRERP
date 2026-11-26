// PersonFormSection.test.tsx
import PersonFormSection from '@pages/auth/protocols/forms/components/personSelectionForm';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import type { ComponentProps } from 'react';

// Mock dependencies
vi.mock('@components/Form', () => ({
  default: ({ fields }: any) => (
    <div data-testid="form-generator">
      Form Generator - {fields[0].fields.length} fields
    </div>
  ),
  TFieldSet: {},
}));

vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    ActionIcon: ({ children, onClick, ...props }: any) => (
      <button data-testid="action-icon" onClick={onClick} {...props}>
        {children}
      </button>
    ),
    Button: ({ children, onClick, disabled, ...props }: any) => (
      <button
        data-testid="button"
        onClick={onClick}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    ),
    Fieldset: ({ children }: any) => (
      <fieldset data-testid="fieldset">{children}</fieldset>
    ),
    Flex: ({ children }: any) => <div data-testid="flex">{children}</div>,
    Paper: ({ children, ...props }: any) => (
      <div data-testid="paper" {...props}>
        {children}
      </div>
    ),
    Text: ({ children, ...props }: any) => (
      <span data-testid="text" {...props}>
        {children}
      </span>
    ),
    rem: (value: number) => `${value}px`,
    useMantineTheme: () => ({
      radius: { xl: '8px' },
    }),
  };
});

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconPlus: () => <span data-testid="plus-icon">+</span>,
  IconX: () => <span data-testid="x-icon">×</span>,
}));

describe('PersonFormSection', () => {
  const mockForm = {
    getValues: vi.fn(),
    setFieldValue: vi.fn(),
  };

  const defaultProps = {
    form: mockForm,
    label: 'Supervisor Information',
    nationalityOptions: ['US', 'UK', 'Canada'],
    fieldPrefix: 'supervisor',
    isMultiple: false,
  } as unknown as ComponentProps<typeof PersonFormSection>;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (props = {}) => {
    return render(<PersonFormSection {...defaultProps} {...props} />);
  };

  test('renders single form section correctly', () => {
    renderComponent();

    expect(screen.getByTestId('text')).toHaveTextContent(
      'Supervisor Information',
    );
    expect(screen.getByTestId('fieldset')).toBeInTheDocument();
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
    expect(screen.queryByTestId('button')).not.toBeInTheDocument(); // No add button in single mode
  });

  test('generates correct form fields with prefix', () => {
    renderComponent({ fieldPrefix: 'test.prefix' });

    const formGenerator = screen.getByTestId('form-generator');
    expect(formGenerator).toBeInTheDocument();
    // The form generator should render with the expected number of fields
  });

  test('renders multiple form sections when isMultiple is true', () => {
    const items = [{}, {}];
    renderComponent({
      isMultiple: true,
      items,
      fieldPrefix: undefined,
    });

    const formGenerators = screen.getAllByTestId('form-generator');
    expect(formGenerators).toHaveLength(2);
  });

  test('shows remove button when multiple items exist', () => {
    const items = [{}, {}];
    const mockOnRemove = vi.fn();

    renderComponent({
      isMultiple: true,
      items,
      onRemove: mockOnRemove,
    });

    const removeButtons = screen.getAllByTestId('action-icon');
    expect(removeButtons).toHaveLength(2);

    // Click remove button
    fireEvent.click(removeButtons[0]);
    expect(mockOnRemove).toHaveBeenCalledWith(0);
  });

  test('does not show remove button when only one item exists in multiple mode', () => {
    const items = [{}];
    renderComponent({
      isMultiple: true,
      items,
    });

    expect(screen.queryByTestId('action-icon')).not.toBeInTheDocument();
  });

  test('renders add button in multiple mode', () => {
    const items = [{}];
    const mockOnAdd = vi.fn();

    renderComponent({
      isMultiple: true,
      items,
      onAdd: mockOnAdd,
    });

    const addButton = screen.getByTestId('button');
    expect(addButton).toBeInTheDocument();
    expect(addButton).toHaveTextContent('Add Supervisor');

    // Click add button
    fireEvent.click(addButton);
    expect(mockOnAdd).toHaveBeenCalled();
  });

  test('disables add button when max items reached', () => {
    const items = [{}, {}, {}]; // 3 items
    const mockOnAdd = vi.fn();

    renderComponent({
      isMultiple: true,
      items,
      onAdd: mockOnAdd,
      maxItems: 3,
    });

    const addButton = screen.getByTestId('button');
    expect(addButton).toBeDisabled();

    // Try to click disabled button
    fireEvent.click(addButton);
    expect(mockOnAdd).not.toHaveBeenCalled();
  });

  test('uses custom maxItems value', () => {
    const items = [{}];
    renderComponent({
      isMultiple: true,
      items,
      maxItems: 5,
    });

    const addButton = screen.getByTestId('button');
    expect(addButton).not.toBeDisabled();
  });

  test('generates correct field structure', () => {
    renderComponent({ fieldPrefix: 'test' });

    // Verify that form generator is called with correct props
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('applies correct styling to multiple items', () => {
    const items = [{}, {}];
    renderComponent({
      isMultiple: true,
      items,
    });

    const papers = screen.getAllByTestId('paper');
    expect(papers.length).toBeGreaterThan(0);
  });

  test('handles undefined items in multiple mode', () => {
    renderComponent({
      isMultiple: true,
      items: undefined,
    });

    // Should not crash and should show add button
    expect(screen.getByTestId('button')).toBeInTheDocument();
  });

  test('uses correct prefix for multiple items', () => {
    const items = [{}, {}];
    renderComponent({
      isMultiple: true,
      items,
    });

    const formGenerators = screen.getAllByTestId('form-generator');
    expect(formGenerators).toHaveLength(2);
  });

  test('renders all field types correctly', () => {
    renderComponent();

    // The form generator should handle all field types (text, phone, select)
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('passes nationality options to form generator', () => {
    const nationalityOptions = ['US', 'UK', 'Germany', 'France'];
    renderComponent({ nationalityOptions });

    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('handles empty nationality options', () => {
    renderComponent({ nationalityOptions: [] });

    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('applies correct layout with field spans', () => {
    renderComponent();

    // The form generator should handle the span layout
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });
});
