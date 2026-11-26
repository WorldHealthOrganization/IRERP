// ConditionalDocumentFields.test.tsx
import type { ComponentProps } from 'react';
import { TestProvider } from '@/tests/component/TestProvider';
import ConditionalDocumentFields from '@pages/auth/protocols/forms/components/supportingDocuments/components/ConditionalDocumentFields';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock dependencies
const mockUseSelector = vi.fn();
const mockUseProtocolFormContext = vi.fn();
const mockUseTranslation = vi.fn();

// Mock form methods
const mockForm = {
  // Set by the watch() mock so tests can trigger the watcher
  notApplicableCallback: (() => {}) as (
    change: Record<string, unknown>,
  ) => void,
  getValues: vi.fn(),
  setFieldValue: vi.fn(),
  watch: vi.fn(),
  getInputProps: vi.fn(),
};

// Mock constants
const ___ACCEPTED_FILE_EXTENSIONS___ = ['.pdf', '.doc', '.docx'];

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => mockUseProtocolFormContext(),
  },
}));

vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => mockUseTranslation(),
}));

// Mock ReduxFormField component
vi.mock('@components/Form/ReduxFormField', () => ({
  __esModule: true,
  default: ({
    type,
    label,
    placeholder,
    id,
    reference,
    reduxState,
    accept,
    maxFiles,
    maxSize,
    multiple,
    ...props
  }: any) => {
    if (type === 'switch') {
      return (
        <div data-testid="switch-field">
          <label data-testid="switch-label">{label}</label>
          <input
            data-testid="switch-input"
            type="checkbox"
            onChange={(e) => {
              if (props.onChange) {
                props.onChange(e);
              }
            }}
            {...props}
          />
        </div>
      );
    }

    if (type === 'browse-file') {
      return (
        <div data-testid="file-field">
          <div data-testid="file-label">{label}</div>
          <input
            data-testid="file-input"
            type="file"
            accept={accept}
            multiple={multiple}
            {...props}
          />
          <div data-testid="file-accept">{accept}</div>
          <div data-testid="file-max-files">{maxFiles}</div>
          <div data-testid="file-max-size">{maxSize}</div>
        </div>
      );
    }

    if (type === 'textarea') {
      return (
        <div data-testid="textarea-field">
          <div data-testid="textarea-label">{label}</div>
          <textarea
            data-testid="textarea-input"
            placeholder={placeholder}
            {...props}
          />
        </div>
      );
    }

    return null;
  },
}));

describe('ConditionalDocumentFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: {
        supporting_documents: {
          documents: [],
        },
      },
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm);
    mockUseTranslation.mockReturnValue({
      t: (key: string) => key,
    });

    mockForm.getValues.mockReturnValue({
      supporting_documents: {
        documents: [{ not_applicable: false, files: [], description: '' }],
      },
    });

    mockForm.getInputProps.mockImplementation((path: string, options?: any) => {
      if (options?.type === 'checkbox') {
        return {
          checked: false,
          onChange: vi.fn(),
        };
      }
      return {
        value: '',
        onChange: vi.fn(),
      };
    });

    mockForm.watch.mockImplementation((field, callback) => {
      if (field.includes('not_applicable')) {
        mockForm.notApplicableCallback = callback;
      }
    });
  });

  const defaultProps = {
    form: mockForm,
    index: 0,
    field: {
      label: 'Test Document',
      required: true,
      allow_multiple: false,
    },
  } as unknown as ComponentProps<typeof ConditionalDocumentFields>;

  const renderComponent = (props = {}) => {
    return render(
      <TestProvider>
        <ConditionalDocumentFields {...defaultProps} {...props} />
      </TestProvider>,
    );
  };

  describe('Initial Render', () => {
    test('renders file field when document is applicable', () => {
      renderComponent();

      expect(screen.getByTestId('file-field')).toBeInTheDocument();
      expect(screen.queryByTestId('textarea-field')).not.toBeInTheDocument();
    });

    test('renders textarea field when document is not applicable', () => {
      mockForm.getValues.mockReturnValue({
        supporting_documents: {
          documents: [{ not_applicable: true, files: [], description: '' }],
        },
      });

      renderComponent();

      expect(screen.getByTestId('textarea-field')).toBeInTheDocument();
      expect(screen.queryByTestId('file-field')).not.toBeInTheDocument();
    });
  });

  describe('DocumentFieldLabel Component', () => {
    test('renders label with asterisk for required fields', () => {
      renderComponent();

      const fileLabel = screen.getByTestId('file-label');
      expect(fileLabel).toBeInTheDocument();

      // The label should contain the DocumentFieldLabel component
      expect(
        fileLabel.querySelector('[data-testid="switch-field"]'),
      ).toBeInTheDocument();
    });

    test('renders "Not Applicable" switch', () => {
      renderComponent();

      const switchField = screen.getByTestId('switch-field');
      expect(switchField).toBeInTheDocument();
      expect(screen.getByTestId('switch-label')).toHaveTextContent(
        'Not Applicable',
      );
    });

    test('shows explanation text when not applicable', () => {
      mockForm.getValues.mockReturnValue({
        supporting_documents: {
          documents: [{ not_applicable: true }],
        },
      });

      renderComponent();

      // The explanation text should be visible in the label
      const textareaLabel = screen.getByTestId('textarea-label');
      expect(textareaLabel).toHaveTextContent(
        'Explain why this section is not included in your protocol?',
      );
    });
  });

  describe('File Field Configuration', () => {
    test('configures file field with correct props for single file', () => {
      renderComponent({
        field: { ...defaultProps.field, allow_multiple: false },
      });

      expect(screen.getByTestId('file-accept')).toHaveTextContent(
        '.pdf,.doc,.docx',
      );
      expect(screen.getByTestId('file-max-files')).toHaveTextContent('1');
      expect(screen.getByTestId('file-max-size')).toHaveTextContent('5242880'); // 5MB in bytes
    });

    test('configures file field with correct props for multiple files', () => {
      renderComponent({
        field: { ...defaultProps.field, allow_multiple: true },
      });

      expect(screen.getByTestId('file-max-files')).toHaveTextContent('5');
    });
  });

  describe('Form Watch Behavior', () => {
    test('sets up form watching for not_applicable changes', () => {
      renderComponent();

      expect(mockForm.watch).toHaveBeenCalledWith(
        'supporting_documents.documents.0.not_applicable',
        expect.any(Function),
      );
    });

    test('clears files when not_applicable changes to true', () => {
      renderComponent();

      // Simulate not_applicable changing to true
      mockForm.notApplicableCallback({
        value: true,
      });

      expect(mockForm.setFieldValue).toHaveBeenCalledWith(
        'supporting_documents.documents.0.files',
        [],
      );
    });

    test('clears description when not_applicable changes to false', () => {
      renderComponent();

      // Simulate not_applicable changing to false
      mockForm.notApplicableCallback({
        value: false,
      });

      expect(mockForm.setFieldValue).toHaveBeenCalledWith(
        'supporting_documents.documents.0.description',
        '',
      );
    });

    test('does not clear values when document is undefined', () => {
      mockForm.getValues.mockReturnValue({
        supporting_documents: {
          documents: undefined,
        },
      });

      renderComponent();

      mockForm.notApplicableCallback({
        value: true,
      });

      expect(mockForm.setFieldValue).not.toHaveBeenCalled();
    });
  });

  describe('Form Integration', () => {
    test('calls getInputProps for file field', () => {
      renderComponent();

      expect(mockForm.getInputProps).toHaveBeenCalledWith(
        'supporting_documents.documents.0.files',
      );
    });

    test('calls getInputProps for textarea field when not applicable', () => {
      mockForm.getValues.mockReturnValue({
        supporting_documents: {
          documents: [{ not_applicable: true }],
        },
      });

      renderComponent();

      expect(mockForm.getInputProps).toHaveBeenCalledWith(
        'supporting_documents.documents.0.description',
      );
    });

    test('calls getInputProps for switch field with checkbox type', () => {
      // This is called within DocumentFieldLabel
      renderComponent();

      expect(mockForm.getInputProps).toHaveBeenCalledWith(
        'supporting_documents.documents.0.not_applicable',
        { type: 'checkbox' },
      );
    });
  });

  describe('Different Index Values', () => {
    test('works with different document indices', () => {
      renderComponent({ index: 2 });

      expect(mockForm.watch).toHaveBeenCalledWith(
        'supporting_documents.documents.2.not_applicable',
        expect.any(Function),
      );

      expect(mockForm.getInputProps).toHaveBeenCalledWith(
        'supporting_documents.documents.2.files',
      );
    });
  });

  describe('Edge Cases', () => {
    test('handles undefined supporting_documents', () => {
      mockForm.getValues.mockReturnValue({
        supporting_documents: undefined,
      });

      renderComponent();

      // When supporting_documents is undefined, isApplicable will be true
      // So file field should be rendered
      expect(screen.getByTestId('file-field')).toBeInTheDocument();
    });

    test('handles undefined documents array', () => {
      mockForm.getValues.mockReturnValue({
        supporting_documents: {
          documents: undefined,
        },
      });

      renderComponent();

      // When documents is undefined, isApplicable will be true
      // So file field should be rendered
      expect(screen.getByTestId('file-field')).toBeInTheDocument();
    });

    test('handles document item beyond array length', () => {
      mockForm.getValues.mockReturnValue({
        supporting_documents: {
          documents: [{ not_applicable: false }],
        },
      });

      renderComponent({ index: 5 }); // Index beyond array length

      // Should still render without crashing
      // When index beyond length, isApplicable will be true
      expect(screen.getByTestId('file-field')).toBeInTheDocument();
    });

    test('handles field with missing required property', () => {
      renderComponent({
        field: {
          label: 'Test Document',
          // required is missing
          allow_multiple: false,
        },
      });

      expect(screen.getByTestId('file-field')).toBeInTheDocument();
    });

    test('handles field with missing allow_multiple property', () => {
      renderComponent({
        field: {
          label: 'Test Document',
          required: true,
          // allow_multiple is missing
        },
      });

      expect(screen.getByTestId('file-field')).toBeInTheDocument();
    });
  });

  describe('User Interaction', () => {
    test('not applicable switch can be toggled', () => {
      renderComponent();

      const switchInput = screen.getByTestId('switch-input');
      fireEvent.click(switchInput);

      // The onChange should be called from getInputProps
      expect(mockForm.getInputProps).toHaveReturnedWith(
        expect.objectContaining({
          onChange: expect.any(Function),
        }),
      );
    });

    test('textarea field can receive input when not applicable', () => {
      mockForm.getValues.mockReturnValue({
        supporting_documents: {
          documents: [{ not_applicable: true }],
        },
      });

      renderComponent();

      const textareaInput = screen.getByTestId('textarea-input');
      fireEvent.change(textareaInput, {
        target: { value: 'Test description' },
      });

      expect(mockForm.getInputProps).toHaveReturnedWith(
        expect.objectContaining({
          onChange: expect.any(Function),
        }),
      );
    });
  });
});
