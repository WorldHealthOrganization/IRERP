import { TestProvider } from '@/tests/component/TestProvider'; // if you have one
import ContactPersonOldNewValue from '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/ContactPersonOldNewValue';
import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';

const mockData = {
  fields: [
    {
      field_name: 'last_name',
      updated_value: { last_name: 'Smith' },
      value: { last_name: 'Johnson' },
    },
    {
      field_name: 'honorific',
      updated_value: { honorific: 'Dr.' },
      value: { honorific: 'Mr.' },
    },
    {
      field_name: 'first_name',
      updated_value: { first_name: 'Alice' },
      value: { first_name: 'Alicia' },
    },
  ],
} as unknown as ComponentProps<typeof ContactPersonOldNewValue>['data'];

describe('ContactPersonOldNewValue', () => {
  beforeEach(() => {
    render(
      <TestProvider>
        <ContactPersonOldNewValue data={mockData} />
      </TestProvider>,
    );
  });

  it('renders the fields sorted with first_name first', () => {
    const texts = screen
      .getAllByText(/-/, { selector: 'div, span, p' })
      .map((el) => el.textContent);
    // first field label should be "First Name - "
    expect(texts[0]?.toLowerCase()).toContain('first name -');
  });

  it('renders normalized labels and values correctly', () => {
    // Honorific is shown as Designation
    expect(screen.getByText(/^Designation -/i)).toBeInTheDocument();

    // Check updated value for last_name
    expect(screen.getByText(/Smith/i)).toBeInTheDocument();

    // Check old value (line-through) for last_name
    const oldValue = screen.getByText(/Johnson/i);
    expect(oldValue).toBeInTheDocument();
    expect(oldValue).toHaveStyle('text-decoration: line-through');
  });

  it('renders updated and old values correctly with correct casing', () => {
    // Updated first name
    expect(screen.getByText('Alice')).toBeInTheDocument();

    // Old first name with line-through
    const oldFirstName = screen.getByText('Alicia');
    expect(oldFirstName).toBeInTheDocument();
    expect(oldFirstName).toHaveStyle('text-decoration: line-through');
  });
});
