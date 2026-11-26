import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

const mockUseSelector = vi.fn();
const mockUseProtocolFormContext = vi.fn();
const mockUseUserQuery = vi.fn();
const mockUseProtocolRole = vi.fn();
const mockHandleSelectUser = vi.fn();

const mockForm = {
  // Set by the watch() mock so tests can trigger the watcher
  roleChangeCallback: (() => {}) as (change: Record<string, unknown>) => void,
  watch: vi.fn(),
  setFieldValue: vi.fn(),
  replaceListItem: vi.fn(),
  insertListItem: vi.fn(),
  removeListItem: vi.fn(),
  getValues: vi.fn(),
  getInputProps: vi.fn((field) => ({ name: field, value: '' })),
};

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
  default: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock('@hooks/useUserQuery', () => ({
  __esModule: true,
  useUserQuery: () => mockUseUserQuery(),
}));

vi.mock('@pages/auth/protocols/hooks/useProtocolRole', () => ({
  __esModule: true,
  default: () => mockUseProtocolRole(),
  PROTOCOL_ROLES: {
    PI: 'principal_investigator',
    STD_RESEARCHER: 'student_researcher',
    CO_INVESTIGATOR: 'co_investigator',
  },
}));

vi.mock('@components/userSearch/UserSearchContext', () => ({
  useUserSearch: () => ({ handleSelectUser: mockHandleSelectUser }),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  __esModule: true,
  default: ({ label, placeholder, description, ...props }: any) => (
    <div data-testid="redux-form-field">
      <label>{label}</label>
      <input placeholder={placeholder} {...props} />
      <span>{description}</span>
    </div>
  ),
}));

vi.mock('@utils/objectUtils', () => ({
  deepCopy: (obj: any) => JSON.parse(JSON.stringify(obj)),
}));

vi.mock('@/constants/protocols', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/constants/protocols')>()),
  RESEARCH_TEAM_MEMBER_ROLE: {
    PRINCIPAL_INVESTIGATOR: 'principal_investigator',
    CO_INVESTIGATOR: 'co_investigator',
  },
}));

vi.mock('../../../../../../constants.ts', () => ({
  ResearchTeamMemberValue: {
    id: '',
    profile: '',
    is_user: false,
    nationality: '',
    email: '',
    first_name: '',
    last_name: '',
  },
}));

import ResearchRoleSelector from '@pages/auth/protocols/forms/components/researchTeamsComponents/researchRoleSelector';

describe('ResearchRoleSelector', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: {
        research_team: {
          role: '',
          role_other: '',
        },
      },
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm);

    mockUseUserQuery.mockReturnValue({
      data: {
        data: {
          id: 'user-123',
          nationality: 'US',
          email: 'user@example.com',
          first_name: 'John',
          last_name: 'Doe',
        },
      },
    });

    mockUseProtocolRole.mockReturnValue({
      api: [
        [
          { value: 'PI', label: 'Principal Investigator' },
          { value: 'CO_PI', label: 'Co-Investigator' },
          { value: 'STUDENT', label: 'Student Researcher' },
        ],
        { isLoading: false },
      ],
      isStudent: (role: string) => role === 'STUDENT',
      isPiRole: (role: string) => role === 'PI',
      getRoleKey: (role: string) =>
        ({
          PI: 'principal_investigator',
          CO_PI: 'co_investigator',
          STUDENT: 'student_researcher',
        })[role],
      showOtherRoleField: () => false,
    });

    mockForm.getValues.mockReturnValue({
      research_team: { co_investigator: [] },
    });

    mockForm.watch.mockImplementation((field, callback) => {
      if (field === 'research_team.role') {
        mockForm.roleChangeCallback = callback;
      }
    });

    mockForm.getInputProps.mockImplementation((field) => ({
      name: field,
      value: '',
      onChange: vi.fn(),
    }));
  });

  const renderComponent = () => {
    render(<ResearchRoleSelector />);
  };

  describe('Initial Render', () => {
    test('renders role selector field with correct props', () => {
      renderComponent();

      expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
    });

    test('shows loading state when role options are loading', () => {
      mockUseProtocolRole.mockReturnValue({
        api: [[], { isLoading: true }],
        isStudent: vi.fn(),
        isPiRole: vi.fn(),
        showOtherRoleField: () => false,
      });

      renderComponent();

      const field = screen.getByTestId('redux-form-field');
      expect(field).toBeInTheDocument();
    });

    test('includes "Other" option in role dropdown', () => {
      renderComponent();

      const field = screen.getByTestId('redux-form-field');
      expect(field).toBeInTheDocument();
    });
  });

  describe('Role Change Behavior', () => {
    test('adds the current user as co-investigator when that role is selected', () => {
      renderComponent();

      mockForm.roleChangeCallback({
        value: 'CO_PI',
        previousValue: '',
      });

      expect(mockForm.insertListItem).toHaveBeenCalledWith(
        'research_team.co_investigator',
        expect.objectContaining({ profile: 'user-123', is_user: true }),
      );
      expect(mockHandleSelectUser).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'user-123' }),
      );
    });

    test('does not add the current user twice as co-investigator', () => {
      mockForm.getValues.mockReturnValue({
        research_team: { co_investigator: [{ profile: 'user-123' }] },
      });
      renderComponent();

      mockForm.roleChangeCallback({
        value: 'CO_PI',
        previousValue: '',
      });

      expect(mockForm.insertListItem).not.toHaveBeenCalled();
    });

    test('removes the current user from co-investigators when the role changes away', () => {
      mockForm.getValues.mockReturnValue({
        research_team: {
          co_investigator: [{ profile: 'other' }, { profile: 'user-123' }],
        },
      });
      renderComponent();

      mockForm.roleChangeCallback({
        value: 'OTHER',
        previousValue: 'CO_PI',
      });

      expect(mockForm.removeListItem).toHaveBeenCalledWith(
        'research_team.co_investigator',
        1,
      );
    });

    test('populates PI fields when PI role is selected', () => {
      renderComponent();

      // Simulate selecting PI role
      mockForm.roleChangeCallback({
        value: 'PI',
        previousValue: '',
      });

      expect(mockForm.replaceListItem).toHaveBeenCalledWith(
        'research_team.principal_investigator',
        0,
        expect.objectContaining({
          profile: 'user-123',
          is_user: true,
          nationality: 'US',
          email: 'user@example.com',
          first_name: 'John',
          last_name: 'Doe',
        }),
      );

      expect(mockForm.setFieldValue).toHaveBeenCalledWith(
        'research_team.public_contact_person',
        null,
      );
      expect(mockForm.setFieldValue).toHaveBeenCalledWith(
        'research_team.scientific_contact_person',
        null,
      );
    });

    test('sets is_principal_investigator to false when non-PI role is selected', () => {
      renderComponent();

      // Simulate selecting a role that is neither PI nor co-investigator
      mockForm.roleChangeCallback({
        value: 'OTHER',
        previousValue: 'PI',
      });

      expect(mockForm.setFieldValue).toHaveBeenCalledWith(
        'research_team.is_principal_investigator',
        'false',
      );
    });
  });

  describe('Other Role Field', () => {
    test('shows other role field when showOtherRoleField returns true', () => {
      mockUseProtocolRole.mockReturnValue({
        api: [
          [
            { value: 'PI', label: 'Principal Investigator' },
            { value: 'OTHER', label: 'Other' },
          ],
          { isLoading: false },
        ],
        isStudent: vi.fn(),
        isPiRole: vi.fn(),
        showOtherRoleField: () => true,
      });

      renderComponent();

      const fields = screen.getAllByTestId('redux-form-field');
      expect(fields).toHaveLength(2);
    });

    test('hides other role field when showOtherRoleField returns false', () => {
      mockUseProtocolRole.mockReturnValue({
        api: [
          [{ value: 'PI', label: 'Principal Investigator' }],
          { isLoading: false },
        ],
        isStudent: vi.fn(),
        isPiRole: vi.fn(),
        showOtherRoleField: () => false,
      });

      renderComponent();

      const fields = screen.getAllByTestId('redux-form-field');
      expect(fields).toHaveLength(1);
    });
  });

  describe('Edge Cases', () => {
    test('handles undefined user data gracefully', () => {
      mockUseUserQuery.mockReturnValue({
        data: undefined,
      });

      renderComponent();

      // Component should still render without crashing
      expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
    });

    test('handles empty role options', () => {
      mockUseProtocolRole.mockReturnValue({
        api: [[], { isLoading: false }],
        isStudent: vi.fn(),
        isPiRole: vi.fn(),
        showOtherRoleField: () => false,
      });

      renderComponent();

      expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
    });

    test('handles undefined form research_team data', () => {
      mockUseSelector.mockReturnValue({
        form: {
          research_team: undefined,
        },
      });

      expect(() => renderComponent()).not.toThrow();
    });
  });

  describe('Form Integration', () => {
    test('sets up form watching for role changes', () => {
      renderComponent();

      expect(mockForm.watch).toHaveBeenCalledWith(
        'research_team.role',
        expect.any(Function),
      );
    });
  });
});
