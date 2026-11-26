import { MantineProvider } from '@mantine/core';
import ResearchConductedOldNewValue from '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/ResearchConductedOldNewValue';
import { render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';

describe('ResearchConductedOldNewValue', () => {
  const mockData = {
    field_name: 'research_conducted',
    updated_value: {
      research_conducted: [
        { name: 'New Research 1', description: 'Desc 1' },
        { name: 'New Research 2', description: 'Desc 2' },
      ],
    },
    value: {
      research_conducted: [
        { name: 'Old Research 1', description: 'Old Desc 1' },
        { name: 'Old Research 2', description: 'Old Desc 2' },
      ],
    },
  } as unknown as ComponentProps<typeof ResearchConductedOldNewValue>['data'];

  const renderComponent = (data: typeof mockData) => {
    return render(
      <MantineProvider>
        <ResearchConductedOldNewValue data={data} />
      </MantineProvider>,
    );
  };

  it('renders all research items with test IDs', () => {
    renderComponent(mockData);

    // Verify title
    expect(screen.getByTestId('research-conducted-title')).toHaveTextContent(
      'Research Conducted',
    );

    // Verify updated research items
    const updatedBadges = screen.getAllByTestId('updated-research-badge');
    expect(updatedBadges).toHaveLength(2);
    expect(updatedBadges[0]).toHaveTextContent('New Research 1');
    expect(updatedBadges[1]).toHaveTextContent('New Research 2');

    // Verify old research items
    const oldBadges = screen.getAllByTestId('old-research-badge');
    expect(oldBadges).toHaveLength(2);
    expect(oldBadges[0]).toHaveTextContent('Old Research 1');
    expect(oldBadges[1]).toHaveTextContent('Old Research 2');
    expect(oldBadges[0]).toHaveStyle('text-decoration: line-through');
  });

  it('handles missing updated_value', () => {
    const data = {
      ...mockData,
      updated_value: undefined,
    } as unknown as typeof mockData;
    renderComponent(data);

    expect(screen.queryAllByTestId('updated-research-badge')).toHaveLength(0);
    expect(screen.getAllByTestId('old-research-badge')).toHaveLength(2);
  });

  it('handles missing value', () => {
    const data = {
      ...mockData,
      value: undefined,
    } as unknown as typeof mockData;
    renderComponent(data);

    expect(screen.getAllByTestId('updated-research-badge')).toHaveLength(2);
    expect(screen.queryAllByTestId('old-research-badge')).toHaveLength(0);
  });

  it('handles empty arrays', () => {
    const data = {
      ...mockData,
      updated_value: { research_conducted: [] },
      value: { research_conducted: [] },
    } as unknown as typeof mockData;
    renderComponent(data);

    expect(screen.queryAllByTestId('updated-research-badge')).toHaveLength(0);
    expect(screen.queryAllByTestId('old-research-badge')).toHaveLength(0);
  });
});
