import { TestProvider } from '@/tests/component/TestProvider';
import { JuridictionScopeOldNewValue } from '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/JuridictionScopeOldNewValue';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { TFollowUps } from '@/validations/followup.validation';

// Mock the normalizeSnakeCase utility
vi.mock('@utils/normalizeSnakeCase', () => ({
  default: (str: string) => str.split('_').join(' '),
}));

describe('JuridictionScopeOldNewValue', () => {
  const baseData = {
    fields: [
      {
        field_name: 'juridiction_scope',
        updated_value: { juridiction_scope: 'department' },
        value: { juridiction_scope: 'region' },
      },
      {
        field_name: 'other_field',
        updated_value: { other_field: 'new_value' },
        value: { other_field: 'old_value' },
      },
    ],
  } as unknown as TFollowUps;

  it('renders all fields if juridiction_scope updated value is "department"', () => {
    render(
      <TestProvider>
        <JuridictionScopeOldNewValue data={baseData} />
      </TestProvider>,
    );

    // Check juridiction_scope field
    const scopeField = screen.getByTestId('field-juridiction_scope');
    expect(scopeField).toHaveTextContent('juridiction scope');
    expect(scopeField).toHaveTextContent('department');
    expect(scopeField).toHaveTextContent('region');

    // Check other_field
    const otherField = screen.getByTestId('field-other_field');
    expect(otherField).toHaveTextContent('other field');
    expect(otherField).toHaveTextContent('new value');
    expect(otherField).toHaveTextContent('old value');

    // Check strikethrough styles
    const oldValues = screen.getAllByText((content, element) => {
      return (
        (content === 'region' || content === 'old value') &&
        element?.tagName.toLowerCase() === 'span'
      );
    });
    oldValues.forEach((element) => {
      expect(element).toHaveStyle('text-decoration: line-through');
    });
  });

  // Since cc2f68c37 every changed field is shown, whatever the scope
  it('renders all fields when updated value is not "department"', () => {
    const data = {
      fields: [
        {
          field_name: 'juridiction_scope',
          updated_value: { juridiction_scope: 'province' },
          value: { juridiction_scope: 'region' },
        },
        {
          field_name: 'other_field',
          updated_value: { other_field: 'new_value' },
          value: { other_field: 'old_value' },
        },
      ],
    } as unknown as TFollowUps;

    render(
      <TestProvider>
        <JuridictionScopeOldNewValue data={data} />
      </TestProvider>,
    );

    // Check juridiction_scope field exists
    const scopeField = screen.getByTestId('field-juridiction_scope');
    expect(scopeField).toHaveTextContent('juridiction scope');
    expect(scopeField).toHaveTextContent('province');
    expect(scopeField).toHaveTextContent('region');

    expect(screen.getByTestId('field-other_field')).toBeInTheDocument();
  });

  it('renders nothing if fields are empty', () => {
    render(
      <TestProvider>
        <JuridictionScopeOldNewValue
          data={{ fields: [] } as unknown as TFollowUps}
        />
      </TestProvider>,
    );

    expect(
      screen.queryByTestId('field-juridiction_scope'),
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId('field-other_field')).not.toBeInTheDocument();
  });

  it('handles undefined data gracefully', () => {
    render(
      <TestProvider>
        <JuridictionScopeOldNewValue
          data={undefined as unknown as TFollowUps}
        />
      </TestProvider>,
    );

    expect(
      screen.queryByTestId('field-juridiction_scope'),
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId('field-other_field')).not.toBeInTheDocument();
  });
});
