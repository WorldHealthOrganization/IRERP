import { TestProvider } from '@/tests/component/TestProvider';
import ResearchScopeOldNewValue from '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/ResearchScopeOldNewValue';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';

// Mock the normalizeSnakeCase utility
vi.mock('@utils/normalizeSnakeCase', () => ({
  default: (str: string) => str.split('_').join(' '),
}));

describe('ResearchScopeOldNewValue', () => {
  const mockData = {
    fields: [
      {
        field_name: 'scope_field1',
        value: { scope_field1: true, scope_field2: false },
        updated_value: { scope_field1: false, scope_field2: true },
      },
      {
        field_name: 'scope_field3',
        value: { scope_field3: true },
        updated_value: { scope_field3: false },
      },
    ],
  } as unknown as ComponentProps<typeof ResearchScopeOldNewValue>['data'];

  const renderComponent = (data: typeof mockData) => {
    return render(
      <TestProvider>
        <ResearchScopeOldNewValue data={data} />
      </TestProvider>,
    );
  };

  it('renders all research scope items with test IDs', () => {
    renderComponent(mockData);

    // Verify title
    expect(screen.getByTestId('research-scope-title')).toHaveTextContent(
      'Research Scope',
    );

    // Verify new scope items
    const newBadges = screen.getAllByTestId('new-scope-badge');
    expect(newBadges).toHaveLength(1); // Only scope_field2 is true in updated_value
    expect(newBadges[0]).toHaveTextContent('scope field2');

    // Verify old scope items
    const oldBadges = screen.getAllByTestId('old-scope-badge');
    expect(oldBadges).toHaveLength(2); // scope_field1 and scope_field3 are true in value
    expect(oldBadges[0]).toHaveTextContent('scope field1');
    expect(oldBadges[1]).toHaveTextContent('scope field3');
    expect(oldBadges[0]).toHaveStyle('text-decoration: line-through');
  });

  it('handles empty fields array', () => {
    const data = { fields: [] } as unknown as typeof mockData;
    renderComponent(data);

    expect(screen.getByTestId('research-scope-title')).toBeInTheDocument();
    expect(screen.queryAllByTestId('new-scope-badge')).toHaveLength(0);
    expect(screen.queryAllByTestId('old-scope-badge')).toHaveLength(0);
  });

  it('handles no true values in scope', () => {
    const data = {
      fields: [
        {
          field_name: 'scope_field1',
          value: { scope_field1: false },
          updated_value: { scope_field1: false },
        },
      ],
    } as unknown as typeof mockData;
    renderComponent(data);

    expect(screen.queryAllByTestId('new-scope-badge')).toHaveLength(0);
    expect(screen.queryAllByTestId('old-scope-badge')).toHaveLength(0);
  });
});
