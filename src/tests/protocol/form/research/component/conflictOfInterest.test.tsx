// ConflictOfInterest.test.tsx
import { ConflictOfInterest } from '@pages/auth/protocols/forms/components/researchTeamsComponents/components/conflictOfInterest';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock dependencies
const mockUseSelector = vi.fn();
const mockUseProtocolFormContext = vi.fn();
const mockUseTranslation = vi.fn();

// Mock form methods
const mockForm = {
  // Set by the watch() mock so tests can trigger the watcher
  conflictOfInterestCallback: (() => {}) as (
    change: Record<string, unknown>,
  ) => void,
  getValues: vi.fn(),
  setFieldValue: vi.fn(),
  watch: vi.fn(),
};

// Mock hooks and components
vi.mock('react-redux', () => ({
  useSelector: (...args: any[]) => mockUseSelector(...args),
}));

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

// Fix the FormGenerator mock to avoid JSON stringification
vi.mock('@components/Form', () => ({
  __esModule: true,
  default: ({ fields }: any) => (
    <div data-testid="form-generator">
      <div data-testid="form-fields-count">
        {fields?.[0]?.fields?.length || 0}
      </div>
      <div data-testid="has-declaration-field">
        {fields?.[0]?.fields?.some((field: any) =>
          field?.id?.includes('declaration_of_coi'),
        )
          ? 'yes'
          : 'no'}
      </div>
      <div data-testid="has-helper-text">
        {fields?.[0]?.fields?.some((field: any) => field?.type === 'element')
          ? 'yes'
          : 'no'}
      </div>
    </div>
  ),
  TFieldSet: {},
}));

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => (
    <span data-testid="translation">{tkey}</span>
  ),
}));

vi.mock('@components/Form/helperText', () => ({
  __esModule: true,
  default: ({ helperText }: any) => (
    <div data-testid="helper-text">{helperText}</div>
  ),
}));

vi.mock('@utils/spreadOnCondition', () => ({
  __esModule: true,
  default: (condition: boolean, fields: any[]) => (condition ? fields : []),
}));

vi.mock('@utils/valueExtractor', () => ({
  __esModule: true,
  default: (obj: any, path: string) => {
    const paths = path.split('.');
    let current = obj;
    for (const p of paths) {
      if (current && typeof current === 'object' && p in current) {
        current = current[p];
      } else {
        return undefined;
      }
    }
    return current;
  },
}));

describe('ConflictOfInterest', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: {
        research_team: {},
      },
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm);
    mockUseTranslation.mockReturnValue({ t: (key: string) => key });

    mockForm.getValues.mockReturnValue({
      research_team: {
        has_conflict_of_interest: '',
        declaration_of_coi: '',
      },
    });

    mockForm.watch.mockImplementation((field, callback) => {
      if (field.includes('has_conflict_of_interest')) {
        mockForm.conflictOfInterestCallback = callback;
      }
    });
  });

  const renderComponent = (props = {}) => {
    const defaultProps = {
      fieldKey: 'research_team',
    };

    return render(<ConflictOfInterest {...defaultProps} {...props} />);
  };

  describe('Initial Render', () => {
    test('renders form generator', () => {
      renderComponent();
      expect(screen.getByTestId('form-generator')).toBeInTheDocument();
    });
  });

  describe('Conditional Rendering', () => {
    test('shows only segmented field when no conflict selected', () => {
      renderComponent();
      expect(screen.getByTestId('form-fields-count')).toHaveTextContent('1');
      expect(screen.getByTestId('has-declaration-field')).toHaveTextContent(
        'no',
      );
    });

    test('hides declaration field when has_conflict_of_interest is "no"', () => {
      mockForm.getValues.mockReturnValue({
        research_team: {
          has_conflict_of_interest: 'no',
        },
      });

      renderComponent();

      expect(screen.getByTestId('form-fields-count')).toHaveTextContent('1');
      expect(screen.getByTestId('has-declaration-field')).toHaveTextContent(
        'no',
      );
    });

    test('hides declaration field when has_conflict_of_interest is "not_sure"', () => {
      mockForm.getValues.mockReturnValue({
        research_team: {
          has_conflict_of_interest: 'not_sure',
        },
      });

      renderComponent();

      expect(screen.getByTestId('form-fields-count')).toHaveTextContent('1');
      expect(screen.getByTestId('has-declaration-field')).toHaveTextContent(
        'no',
      );
    });
  });

  describe('Form Watch Behavior', () => {
    test('clears declaration when switching from yes to other values', () => {
      renderComponent();

      mockForm.conflictOfInterestCallback({
        value: 'no',
        previousValue: 'yes',
      });

      expect(mockForm.setFieldValue).toHaveBeenCalledWith(
        'research_team.declaration_of_coi',
        '',
      );
    });

    test('does not clear declaration when switching to yes', () => {
      renderComponent();

      mockForm.conflictOfInterestCallback({
        value: 'yes',
        previousValue: 'no',
      });

      expect(mockForm.setFieldValue).not.toHaveBeenCalledWith(
        'research_team.declaration_of_coi',
        '',
      );
    });
  });

  describe('Edge Cases', () => {
    test('handles undefined form values', () => {
      mockForm.getValues.mockReturnValue(undefined);
      expect(() => renderComponent()).not.toThrow();
    });

    test('handles empty form values', () => {
      mockForm.getValues.mockReturnValue({});
      expect(() => renderComponent()).not.toThrow();
    });

    test('handles undefined conflict of interest value', () => {
      mockForm.getValues.mockReturnValue({
        research_team: {
          has_conflict_of_interest: undefined,
        },
      });

      renderComponent();

      expect(screen.getByTestId('form-fields-count')).toHaveTextContent('1');
      expect(screen.getByTestId('has-declaration-field')).toHaveTextContent(
        'no',
      );
    });
  });

  describe('Form Integration', () => {
    test('sets up form watching for conflict of interest changes', () => {
      renderComponent();

      expect(mockForm.watch).toHaveBeenCalledWith(
        'research_team.has_conflict_of_interest',
        expect.any(Function),
      );
    });
  });
});
