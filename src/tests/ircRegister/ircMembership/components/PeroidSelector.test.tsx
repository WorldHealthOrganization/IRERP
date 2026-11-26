import { TestProvider } from '@/tests/component/TestProvider';
import PeriodSelector from '@pages/auth/ircReview/ircMembership/components/periodSelector';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('<PeriodSelector />', () => {
  const renderComponent = (status?: string) => {
    const mockSetFilters = vi.fn();

    render(
      <TestProvider>
        <PeriodSelector
          filters={{ ...(status && { status }) }}
          setFilters={mockSetFilters}
        />
      </TestProvider>,
    );

    return { mockSetFilters };
  };

  it('selects the correct segment based on filters.status', () => {
    renderComponent('active');

    // Get the first radio input for each option
    const activeRadio = screen.getAllByLabelText(/active/i)[0];
    const inactiveRadio = screen.getAllByLabelText(/inactive/i)[0];

    expect(activeRadio).toBeChecked();
    expect(inactiveRadio).not.toBeChecked();
  });
  it('renders with "inactive" selected when passed in filters', () => {
    renderComponent('inactive');

    // Get the actual radio inputs by their value
    const activeInput = screen.getByDisplayValue('active');
    const inactiveInput = screen.getByDisplayValue('inactive');

    // Check the checked state directly
    expect(activeInput).not.toBeChecked();
    expect(inactiveInput).toBeChecked();
  });

  it('calls setFilters with correct value on change', () => {
    const { mockSetFilters } = renderComponent('active');

    const inactiveSegment = screen.getByRole('radio', { name: /inactive/i });
    fireEvent.click(inactiveSegment);

    expect(mockSetFilters).toHaveBeenCalledWith({ status: 'inactive' });
  });

  it('defaults to "active" when no status is provided', () => {
    renderComponent(); // No status provided

    // Get the actual input elements by their values
    const activeInput = screen.getByDisplayValue('active');
    const inactiveInput = screen.getByDisplayValue('inactive');

    // Check the checked state
    expect(activeInput).toBeChecked();
    expect(inactiveInput).not.toBeChecked();
  });
});
