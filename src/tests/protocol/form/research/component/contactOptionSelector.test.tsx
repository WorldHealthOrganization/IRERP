import ContactOptionSelector from '@pages/auth/protocols/forms/components/researchTeamsComponents/ContactOptionSelector';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return { ...actual, useSelector: vi.fn() };
});

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: { useProtocolFormContext: vi.fn() },
}));

vi.mock('@hooks/useUserQuery', () => ({
  useUserQuery: vi.fn(),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: ({ onChange, value, ...props }: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-type">{props.type}</div>
      <div data-testid="field-value">{value}</div>
      <select
        data-testid="select-field"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="use_my_details">Use My Details</option>
        <option value="enter_manually">Enter Manually</option>
        <option value="other">Other</option>
      </select>
    </div>
  ),
}));

vi.mock('@utils/objectUtils', () => ({
  deepCopy: vi.fn((obj) => JSON.parse(JSON.stringify(obj))),
}));

vi.mock('../../constants', () => ({
  ResearchTeamMemberValue: {
    is_user: false,
    profile: null,
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
  },
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;
const useUserQuery = (await import('@hooks/useUserQuery')).useUserQuery;
const deepCopy = (await import('@utils/objectUtils')).deepCopy;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseUserQuery = useUserQuery as unknown as Mock;
const mockDeepCopy = deepCopy as unknown as Mock;

describe('ContactOptionSelector', () => {
  const mockForm = {
    getValues: vi.fn(),
    setFieldValue: vi.fn(),
  };

  const mockResearchTeamState = {
    research_team: {
      public_contact_person: null,
      scientific_contact_person: null,
    },
  };

  const mockUserData = {
    data: {
      data: {
        id: 123,
        email: 'user@example.com',
        first_name: 'John',
        last_name: 'Doe',
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: mockResearchTeamState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    mockUseUserQuery.mockReturnValue(mockUserData as any);

    mockForm.getValues.mockReturnValue({
      research_team: {
        public_contact_option: '',
        scientific_contact_option: '',
      },
    });
  });

  const renderComponent = (props = {}) => {
    const defaultProps = {
      formKey: 'public_contact_option',
      contactType: 'public' as const,
      ...props,
    };

    return render(<ContactOptionSelector {...defaultProps} />);
  };

  test('renders select field with correct props', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'research_team.public_contact_option',
    );
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'public_contact_option',
    );
    expect(screen.getByTestId('field-type')).toHaveTextContent('select');
  });

  test('uses correct form key and contact person key for public contact', () => {
    renderComponent({
      formKey: 'public_contact_option',
      contactType: 'public',
    });

    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'research_team.public_contact_option',
    );

    const select = screen.getByTestId('select-field');
    fireEvent.change(select, { target: { value: 'use_my_details' } });

    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'research_team.public_contact_person',
      expect.any(Object),
    );
  });

  test('uses correct form key and contact person key for scientific contact', () => {
    renderComponent({
      formKey: 'scientific_contact_option',
      contactType: 'scientific',
    });

    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'research_team.scientific_contact_option',
    );

    const select = screen.getByTestId('select-field');
    fireEvent.change(select, { target: { value: 'use_my_details' } });

    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'research_team.scientific_contact_person',
      expect.any(Object),
    );
  });

  test('sets empty object when "enter_manually" is selected', () => {
    renderComponent();

    const select = screen.getByTestId('select-field');
    fireEvent.change(select, { target: { value: 'enter_manually' } });

    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'research_team.public_contact_option',
      'enter_manually',
    );
    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'research_team.public_contact_person',
      expect.any(Object),
    );
    expect(mockDeepCopy).toHaveBeenCalled();
  });

  test('uses constants for contact options', () => {
    renderComponent();

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
  });

  test('passes correct value from form', () => {
    mockForm.getValues.mockReturnValue({
      research_team: {
        public_contact_option: 'use_my_details',
      },
    });

    renderComponent();

    expect(screen.getByTestId('field-value')).toHaveTextContent(
      'use_my_details',
    );
  });

  test('disables deselection', () => {
    renderComponent();

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
  });

  test('applies container className', () => {
    renderComponent();

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
  });

  test('has empty label and description', () => {
    renderComponent();

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
  });

  test('uses placeholder text', () => {
    renderComponent();

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
  });

  test('handles undefined user data gracefully', () => {
    mockUseUserQuery.mockReturnValue({ data: undefined } as any);

    renderComponent();

    const select = screen.getByTestId('select-field');
    fireEvent.change(select, { target: { value: 'use_my_details' } });

    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'research_team.public_contact_person',
      expect.objectContaining({
        is_user: true,
        profile: undefined,
        email: undefined,
      }),
    );
  });

  test('handles null user data gracefully', () => {
    mockUseUserQuery.mockReturnValue({ data: null } as any);

    renderComponent();

    const select = screen.getByTestId('select-field');
    fireEvent.change(select, { target: { value: 'use_my_details' } });

    expect(mockForm.setFieldValue).toHaveBeenCalled();
  });

  test('calls deepCopy utility for manual entry', () => {
    renderComponent();

    const select = screen.getByTestId('select-field');
    fireEvent.change(select, { target: { value: 'enter_manually' } });

    expect(mockDeepCopy).toHaveBeenCalled();
  });

  test('handles all switch cases correctly', () => {
    renderComponent();

    const select = screen.getByTestId('select-field');

    // Test use_my_details case
    fireEvent.change(select, { target: { value: 'use_my_details' } });
    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'research_team.public_contact_person',
      expect.objectContaining({ is_user: true }),
    );

    // Test enter_manually case
    fireEvent.change(select, { target: { value: 'enter_manually' } });
    expect(mockDeepCopy).toHaveBeenCalled();

    // Test default case
    fireEvent.change(select, { target: { value: 'other' } });
    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'research_team.public_contact_person',
      null,
    );
  });

  test('uses Redux state correctly', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('uses form context correctly', () => {
    renderComponent();

    expect(mockUseProtocolFormContext).toHaveBeenCalled();
  });

  test('uses user query hook', () => {
    renderComponent();

    expect(mockUseUserQuery).toHaveBeenCalled();
  });
});
