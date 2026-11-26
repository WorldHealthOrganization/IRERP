import HealthConditionsField from '@pages/auth/protocols/forms/components/aboutYourResearchComponents/HealthConditionsField';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents/CommonTreeSelect',
  () => ({
    __esModule: true,
    default: (props: any) => (
      <div data-testid="common-tree-select" data-field={props.field} />
    ),
  }),
);

describe('HealthConditionsField', () => {
  it('renders CommonTreeSelect with field="health-condition"', () => {
    render(<HealthConditionsField />);
    const el = screen.getByTestId('common-tree-select');
    expect(el).toBeInTheDocument();
    expect(el).toHaveAttribute('data-field', 'health-condition');
  });
});
