import { TestProvider } from '@/tests/component/TestProvider';
import SelectContact from '@pages/auth/protocols/forms/components/researchTeamsComponents/components/SelectContact';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

const mockUseProtocolFormContext = vi.fn();

const mockForm = {
  getValues: vi.fn(),
  setFieldValue: vi.fn(),
};

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => mockUseProtocolFormContext(),
  },
}));

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: ({ placeholder, label, value, data, onChange, id }: any) => (
    <div data-testid="form-elements">
      <label data-testid="label">{label}</label>
      <select
        data-testid="select"
        value={value}
        onChange={(e) => {
          const selectedOption = data?.find(
            (opt: any) => opt.value === e.target.value,
          );
          onChange(e.target.value, selectedOption);
        }}
      >
        <option value="">{placeholder}</option>
        {data?.map((option: any) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <div data-testid="element-id">{id}</div>
    </div>
  ),
}));

vi.mock('@utils/stringUtils', () => ({
  prettyJoin: (...names: string[]) => names.filter(Boolean).join(' '),
}));

vi.mock('@/constants/protocols', () => ({
  RESEARCH_TEAM_MEMBER_ROLE: {
    PRINCIPAL_INVESTIGATOR: 'principal_investigator',
    CO_PRINCIPAL_INVESTIGATOR: 'co_principal_investigator',
    CO_INVESTIGATOR: 'co_investigator',
    SCIENTIFIC_CONTACT_PERSON: 'scientific_contact_person',
    PUBLIC_CONTACT_PERSON: 'public_contact_person',
  },
}));

describe('SelectContact', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseProtocolFormContext.mockReturnValue(mockForm);

    // Default form values
    mockForm.getValues.mockReturnValue({
      research_team: {
        principal_investigator: [],
        co_principal_investigator: [],
        co_investigator: [],
      },
    });
  });

  const renderComponent = (props = {}) => {
    const defaultProps = {
      type: 'pi' as const,
      formType: 'public' as const,
      value: '',
    };

    return render(
      <TestProvider>
        <SelectContact {...defaultProps} {...props} />
      </TestProvider>,
    );
  };

  describe('Initial Render', () => {
    test('renders select element with correct props for PI', () => {
      renderComponent({ type: 'pi' });

      expect(screen.getByTestId('form-elements')).toBeInTheDocument();
      expect(screen.getByTestId('label')).toHaveTextContent(
        'protocols.steps.researchTeams.scientificContactPerson.inputs.investigator.piLabel',
      );
      expect(screen.getByTestId('select')).toHaveTextContent(
        'Use the Principal Investigator details previously selected',
      );
    });

    test('renders select element with correct props for Co-PI', () => {
      renderComponent({ type: 'co_pi' });

      expect(screen.getByTestId('label')).toHaveTextContent(
        'protocols.steps.researchTeams.scientificContactPerson.inputs.investigator.copiLabel',
      );
      expect(screen.getByTestId('select')).toHaveTextContent(
        'Use one of the Co-PIs/Co-Investigators details previously selected',
      );
    });

    test('uses correct form ID for public contact', () => {
      renderComponent({ formType: 'public' });

      expect(screen.getByTestId('element-id')).toHaveTextContent(
        'research_team.public_contact_person.profile',
      );
    });

    test('uses correct form ID for scientific contact', () => {
      renderComponent({ formType: 'scientific' });

      expect(screen.getByTestId('element-id')).toHaveTextContent(
        'research_team.scientific_contact_person.profile',
      );
    });
  });

  describe('Contact Person Options', () => {
    test('generates PI options correctly', () => {
      const piData = [
        {
          email: 'pi@example.com',
          first_name: 'John',
          middle_name: 'A',
          last_name: 'Doe',
        },
      ];

      mockForm.getValues.mockReturnValue({
        research_team: {
          principal_investigator: piData,
          co_principal_investigator: [],
          co_investigator: [],
        },
      });

      renderComponent({ type: 'pi' });

      const select = screen.getByTestId('select');
      expect(select).toHaveTextContent('John A Doe');
    });

    test('generates Co-PI options correctly', () => {
      const coPis = [
        {
          email: 'copi1@example.com',
          first_name: 'Jane',
          last_name: 'Smith',
        },
      ];
      const coInvestigators = [
        {
          email: 'coinvest@example.com',
          first_name: 'Bob',
          middle_name: 'B',
          last_name: 'Johnson',
        },
      ];

      mockForm.getValues.mockReturnValue({
        research_team: {
          principal_investigator: [],
          co_principal_investigator: coPis,
          co_investigator: coInvestigators,
        },
      });

      renderComponent({ type: 'co_pi' });

      const select = screen.getByTestId('select');
      expect(select).toHaveTextContent('Jane Smith');
      expect(select).toHaveTextContent('Bob B Johnson');
    });

    test('filters out users without email', () => {
      const piData = [
        {
          email: 'valid@example.com',
          first_name: 'Valid',
          last_name: 'User',
        },
        {
          email: '',
          first_name: 'Invalid',
          last_name: 'User',
        },
        {
          first_name: 'NoEmail',
          last_name: 'User',
        },
      ];

      mockForm.getValues.mockReturnValue({
        research_team: {
          principal_investigator: piData,
          co_principal_investigator: [],
          co_investigator: [],
        },
      });

      renderComponent({ type: 'pi' });

      const select = screen.getByTestId('select');
      expect(select).toHaveTextContent('Valid User');
      expect(select).not.toHaveTextContent('Invalid User');
      expect(select).not.toHaveTextContent('NoEmail User');
    });
  });

  describe('Selection Handling', () => {
    test('handles contact selection for public contact', () => {
      const piData = [
        {
          email: 'pi@example.com',
          first_name: 'John',
          last_name: 'Doe',
          profile: '123',
          is_user: true,
        },
      ];

      mockForm.getValues.mockReturnValue({
        research_team: {
          principal_investigator: piData,
          co_principal_investigator: [],
          co_investigator: [],
        },
      });

      renderComponent({ type: 'pi', formType: 'public' });

      const select = screen.getByTestId('select');
      fireEvent.change(select, { target: { value: 'pi@example.com' } });

      expect(mockForm.setFieldValue).toHaveBeenCalledWith(
        'research_team.public_contact_person',
        {
          email: 'pi@example.com',
          first_name: 'John',
          last_name: 'Doe',
          profile: '123',
          is_user: true,
          type: 'public_contact_person',
        },
      );
    });

    test('handles contact selection for scientific contact', () => {
      const piData = [
        {
          email: 'pi@example.com',
          first_name: 'John',
          last_name: 'Doe',
          profile: '123',
          is_user: true,
        },
      ];

      mockForm.getValues.mockReturnValue({
        research_team: {
          principal_investigator: piData,
          co_principal_investigator: [],
          co_investigator: [],
        },
      });

      renderComponent({ type: 'pi', formType: 'scientific' });

      const select = screen.getByTestId('select');
      fireEvent.change(select, { target: { value: 'pi@example.com' } });

      expect(mockForm.setFieldValue).toHaveBeenCalledWith(
        'research_team.scientific_contact_person',
        {
          email: 'pi@example.com',
          first_name: 'John',
          last_name: 'Doe',
          profile: '123',
          is_user: true,
          type: 'scientific_contact_person',
        },
      );
    });

    test('cleans up option data before setting form value', () => {
      const piData = [
        {
          email: 'pi@example.com',
          first_name: 'John',
          last_name: 'Doe',
          value: 'should-be-removed',
          label: 'should-be-removed',
          id: 'should-be-removed',
        },
      ];

      mockForm.getValues.mockReturnValue({
        research_team: {
          principal_investigator: piData,
          co_principal_investigator: [],
          co_investigator: [],
        },
      });

      renderComponent({ type: 'pi' });

      const select = screen.getByTestId('select');
      fireEvent.change(select, { target: { value: 'pi@example.com' } });

      // Should remove id, value, and label properties
      const setValueCall = mockForm.setFieldValue.mock.calls[0];
      const setValueData = setValueCall[1];
      expect(setValueData).not.toHaveProperty('id');
      expect(setValueData).not.toHaveProperty('value');
      expect(setValueData).not.toHaveProperty('label');
    });
  });

  describe('Edge Cases', () => {
    test('handles mixed valid and invalid user arrays', () => {
      mockForm.getValues.mockReturnValue({
        research_team: {
          principal_investigator: [
            { email: 'valid@example.com', first_name: 'Valid' },
          ],
          co_principal_investigator: null,
          co_investigator: undefined,
        },
      });

      // This should not throw an error
      expect(() => renderComponent({ type: 'pi' })).not.toThrow();
    });
  });
});
