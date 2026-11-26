import { TestProvider } from '@/tests/component/TestProvider';
import CustomTabs from '@components/Tabs';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test } from 'vitest';

const tabItems = [
  { value: 'tab1', label: 'Tab 1', content: <div>Content 1</div> },
  { value: 'tab2', label: 'Tab 2', content: <div>Content 2</div> },
];

function renderWithRouter(initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <TestProvider>
        <CustomTabs items={tabItems} />
      </TestProvider>
    </MemoryRouter>,
  );
}

describe('CustomTabs', () => {
  test('renders tab labels correctly', () => {
    renderWithRouter();
    expect(screen.getByText('Tab 1')).toBeInTheDocument();
    expect(screen.getByText('Tab 2')).toBeInTheDocument();
  });

  test('renders default tab panel content based on URL or first item', () => {
    renderWithRouter(['/']);
    expect(screen.getByText('Content 1')).toBeInTheDocument();
  });

  test('renders correct tab panel content based on query param', () => {
    renderWithRouter(['/?tab=tab2']);
    expect(screen.getByText('Content 2')).toBeInTheDocument();
  });

  test('updates the query param when a tab is clicked', () => {
    renderWithRouter(['/']);
    const tab2 = screen.getByText('Tab 2');
    fireEvent.click(tab2);
    expect(screen.getByText('Content 2')).toBeInTheDocument();
  });
});
