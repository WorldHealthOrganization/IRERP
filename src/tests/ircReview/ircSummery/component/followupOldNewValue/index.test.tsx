import { TestProvider } from '@/tests/component/TestProvider';
import FollowUpOldNewValue from '@pages/auth/ircReview/ircSummary/components/followupOldNewValue';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/ResearchScopeOldNewValue',
  () => ({
    __esModule: true,
    default: ({ 'data-testid': testId }: { 'data-testid': string }) => (
      <div data-testid={testId} />
    ),
  }),
);
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/JuridictionScopeOldNewValue',
  () => ({
    __esModule: true,
    JuridictionScopeOldNewValue: ({
      'data-testid': testId,
    }: {
      'data-testid': string;
    }) => <div data-testid={testId} />,
  }),
);

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/ResearchActivityOldNewValue',
  () => ({
    __esModule: true,
    ResearchActivityOldNewValue: ({
      'data-testid': testId,
    }: {
      'data-testid': string;
    }) => <div data-testid={testId} />,
  }),
);

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/NonStudentResearchActivity',
  () => ({
    __esModule: true,
    NonStudentResearchActivityOldNewValue: ({
      'data-testid': testId,
    }: {
      'data-testid': string;
    }) => <div data-testid={testId} />,
  }),
);

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/ContactPersonOldNewValue',
  () => ({
    __esModule: true,
    default: ({ 'data-testid': testId }: { 'data-testid': string }) => (
      <div data-testid={testId} />
    ),
  }),
);

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/AccrediationOldNewValue',
  () => ({
    __esModule: true,
    default: ({ 'data-testid': testId }: { 'data-testid': string }) => (
      <div data-testid={testId} />
    ),
  }),
);

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/ResearchConductedOldNewValue',
  () => ({
    __esModule: true,
    default: ({ 'data-testid': testId }: { 'data-testid': string }) => (
      <div data-testid={testId} />
    ),
  }),
);

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/MembersOldNewValue',
  () => ({
    __esModule: true,
    default: ({ 'data-testid': testId }: { 'data-testid': string }) => (
      <div data-testid={testId} />
    ),
  }),
);

vi.mock('@utils/normalizeSnakeCase', () => ({
  default: (str: string) => str.split('_').join(' '),
}));

describe('FollowUpOldNewValue', () => {
  const renderComponent = (props: any) => {
    return render(
      <TestProvider>
        <FollowUpOldNewValue {...props} />
      </TestProvider>,
    );
  };

  it('renders nothing when no fields', () => {
    renderComponent({ item: { fields: [] } });
    expect(screen.queryByTestId('follow-up-container')).not.toBeInTheDocument();
  });
  it('renders AccrediationOldNewValue for accreditation field', () => {
    renderComponent({
      item: {
        fields: [
          {
            field_name: 'accreditation',
            value: { accreditation: ['old_accreditation'] },
            updated_value: { accreditation: ['new_accreditation'] },
          },
        ],
      },
    });

    expect(screen.getByTestId('accreditation-component')).toBeInTheDocument();
  });

  it('renders ResearchConductedOldNewValue for research_types field', () => {
    renderComponent({
      item: {
        fields: [
          {
            field_name: 'research_types',
            value: { research_types: ['old_type'] },
            updated_value: { research_types: ['new_type'] },
          },
        ],
      },
    });
    expect(
      screen.getByTestId('research-conducted-component'),
    ).toBeInTheDocument();
  });

  it('renders MembersOldNewValue for numeric field names', () => {
    renderComponent({
      item: {
        fields: [
          {
            field_name: '1',
            value: { '1': { name: 'old' } },
            updated_value: { '1': { name: 'new' } },
          },
        ],
      },
    });
    expect(screen.getByTestId('members-component')).toBeInTheDocument();
  });

  it('renders simple field display correctly', () => {
    renderComponent({
      item: {
        fields: [
          {
            field_name: 'test_field',
            value: { test_field: 'old_value' },
            updated_value: { test_field: 'new_value' },
          },
        ],
      },
    });

    expect(screen.getByTestId('field-test_field')).toBeInTheDocument();
    expect(screen.getByTestId('old-value-test_field')).toBeInTheDocument();

    // Account for the normalizeSnakeCase transformation
    expect(screen.getByTestId('old-value-test_field')).toHaveTextContent(
      'old value', // Changed from 'old_value' to 'old value'
    );
    expect(screen.getByTestId('old-value-test_field')).toHaveStyle(
      'text-decoration: line-through',
    );
  });

  it('handles null/undefined values in simple field display', () => {
    renderComponent({
      item: {
        fields: [
          {
            field_name: 'test_field',
            value: { test_field: null },
            updated_value: { test_field: undefined },
          },
        ],
      },
    });

    expect(
      screen.queryByTestId('old-value-test_field'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('null')).not.toBeInTheDocument();
    expect(screen.queryByText('undefined')).not.toBeInTheDocument();
  });
});
