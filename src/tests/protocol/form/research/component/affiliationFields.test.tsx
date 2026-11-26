// AffiliationFields.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import AffiliationFields from '@pages/auth/protocols/forms/components/researchTeamsComponents/components/AffiliationFields';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock dependencies
const mockUseProtocolFormContext = vi.fn();
const mockUseTranslation = vi.fn();
const mockUseFetch = vi.fn();

// Mock form methods
const mockForm = {
  getValues: vi.fn(),
  getInputProps: vi.fn(),
  replaceListItem: vi.fn(),
  removeListItem: vi.fn(),
  insertListItem: vi.fn(),
};

// Mock hooks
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

vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: () => mockUseFetch(),
}));

// Mock components
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: ({
    type,
    placeholder,
    value,
    onChange,
    error,
    label,
    data,
  }: any) => {
    if (type === 'select') {
      return (
        <div data-testid="select-element">
          <label>{label}</label>
          <select
            data-testid="affiliation-select"
            onChange={(e) => onChange(e.target.value)}
          >
            {data?.map((item: any) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          {error && <span data-testid="select-error">{error}</span>}
        </div>
      );
    }

    if (type === 'text') {
      return (
        <input
          data-testid={`text-input-${placeholder}`}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
        />
      );
    }

    return null;
  },
}));

// Mock utilities
vi.mock('@utils/valueExtractor', () => ({
  __esModule: true,
  default: (obj: any, path: string) => {
    const paths = path.split('.');
    let current = obj;
    for (const p of paths) {
      if (current && typeof current === 'object' && p in current) {
        current = current[p];
      } else {
        return [];
      }
    }
    return current || [];
  },
}));

describe('AffiliationFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseProtocolFormContext.mockReturnValue(mockForm);
    mockUseTranslation.mockReturnValue({ t: (key: string) => key });
    mockUseFetch.mockReturnValue({
      data: {
        data: {
          results: [
            { id: 1, name: 'Harvard University' },
            { id: 2, name: 'Stanford University' },
          ],
        },
      },
    });

    mockForm.getValues.mockReturnValue({
      research_team: {
        pi: {
          affiliation: [],
        },
      },
    });

    mockForm.getInputProps.mockReturnValue({
      value: '',
      error: null,
    });
  });

  const renderComponent = (props = {}) => {
    const defaultProps = {
      formPrefix: 'research_team.pi',
    };

    return render(
      <TestProvider>
        <AffiliationFields {...defaultProps} {...props} />
      </TestProvider>,
    );
  };

  describe('Initial Render', () => {
    test('renders affiliation select field', () => {
      renderComponent();

      expect(screen.getByTestId('select-element')).toBeInTheDocument();
      expect(
        screen.getByText(
          'protocols.steps.researchTeams.principalInvestigator.inputs.affiliation.label',
        ),
      ).toBeInTheDocument();
    });

    test('shows no affiliation items when empty', () => {
      renderComponent();

      const textInputs = screen.queryAllByTestId(/text-input-/);
      expect(textInputs).toHaveLength(0);
    });
  });

  describe('Affiliation Items', () => {
    test('renders existing affiliation items', () => {
      mockForm.getValues.mockReturnValue({
        research_team: {
          pi: {
            affiliation: [
              { institution_name: 'Harvard', designation: 'Professor' },
              { institution_name: 'MIT', designation: 'Researcher' },
            ],
          },
        },
      });

      renderComponent();

      const institutionInputs = screen.getAllByTestId(
        'text-input-Institution Name',
      );
      const designationInputs = screen.getAllByTestId('text-input-Designation');

      expect(institutionInputs).toHaveLength(2);
      expect(designationInputs).toHaveLength(2);
    });

    test('allows adding new affiliation via select', () => {
      renderComponent();

      const select = screen.getByTestId('affiliation-select');
      fireEvent.change(select, { target: { value: 'Harvard University' } });

      expect(mockForm.insertListItem).toHaveBeenCalledWith(
        'research_team.pi.affiliation',
        {
          institution_name: 'Harvard University',
          designation: '',
        },
      );
    });

    test('removes affiliation item', () => {
      mockForm.getValues.mockReturnValue({
        research_team: {
          pi: {
            affiliation: [
              { institution_name: 'Harvard', designation: 'Professor' },
            ],
          },
        },
      });

      renderComponent();

      const removeButton = screen.getByRole('button');
      fireEvent.click(removeButton);

      expect(mockForm.removeListItem).toHaveBeenCalledWith(
        'research_team.pi.affiliation',
        0,
      );
    });
  });

  describe('Error Handling', () => {
    test('shows error on select field', () => {
      mockForm.getInputProps.mockReturnValue({
        value: '',
        error: 'Affiliation is required',
      });

      renderComponent();

      expect(screen.getByTestId('select-error')).toHaveTextContent(
        'Affiliation is required',
      );
    });

    test('shows error on institution name field', () => {
      mockForm.getValues.mockReturnValue({
        research_team: {
          pi: {
            affiliation: [
              { institution_name: 'Harvard', designation: 'Professor' },
            ],
          },
        },
      });

      mockForm.getInputProps.mockImplementation((path: string) => {
        if (path === 'research_team.pi.affiliation.0.institution_name') {
          return { error: 'Institution name is required' };
        }
        return { value: '', error: null };
      });

      renderComponent();

      // Error should be passed to the FormElements component
      expect(mockForm.getInputProps).toHaveBeenCalledWith(
        'research_team.pi.affiliation.0.institution_name',
      );
    });
  });

  describe('Edge Cases', () => {
    test('handles empty institutions data', () => {
      mockUseFetch.mockReturnValue({
        data: null,
      });

      renderComponent();

      expect(screen.getByTestId('select-element')).toBeInTheDocument();
    });

    test('handles undefined affiliations', () => {
      mockForm.getValues.mockReturnValue({
        research_team: {
          pi: {
            affiliation: undefined,
          },
        },
      });

      renderComponent();

      const textInputs = screen.queryAllByTestId(/text-input-/);
      expect(textInputs).toHaveLength(0);
    });

    test('handles different form prefixes', () => {
      renderComponent({ formPrefix: 'research_team.co_pi' });

      const select = screen.getByTestId('affiliation-select');
      fireEvent.change(select, { target: { value: 'Stanford University' } });

      expect(mockForm.insertListItem).toHaveBeenCalledWith(
        'research_team.co_pi.affiliation',
        {
          institution_name: 'Stanford University',
          designation: '',
        },
      );
    });

    test('handles empty institution options', () => {
      mockUseFetch.mockReturnValue({
        data: {
          data: {
            results: [],
          },
        },
      });

      renderComponent();

      expect(screen.getByTestId('select-element')).toBeInTheDocument();
    });
  });

  describe('Form Integration', () => {
    test('calls getInputProps for select field', () => {
      renderComponent();

      expect(mockForm.getInputProps).toHaveBeenCalledWith(
        'research_team.pi.affiliation',
      );
    });

    test('uses correct form paths for operations', () => {
      mockForm.getValues.mockReturnValue({
        research_team: {
          pi: {
            affiliation: [{ institution_name: 'Test', designation: 'Test' }],
          },
        },
      });

      renderComponent();

      const institutionInput = screen.getByTestId(
        'text-input-Institution Name',
      );
      fireEvent.change(institutionInput, { target: { value: 'New Value' } });

      expect(mockForm.getInputProps).toHaveBeenCalledWith(
        'research_team.pi.affiliation.0.designation',
      );
      expect(mockForm.getInputProps).toHaveBeenCalledWith(
        'research_team.pi.affiliation.0.institution_name',
      );
    });
  });
});
