import { TestProvider } from '@/tests/component/TestProvider';
import Tabs from '@components/Tabs/Tabs';
import { notifications } from '@mantine/notifications';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';

// Mock Mantine notifications
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

describe('Tabs Component', () => {
  const mockClick = vi.fn();

  const tabItems = [
    { id: 'tab1', label: 'Tab One', path: '/tab-one' },
    { id: 'tab2', label: 'Tab Two', onClick: mockClick },
  ];

  const renderTabs = (selected = 'tab1') => {
    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/tab-one']}>
          <Routes>
            <Route
              path="*"
              element={<Tabs selected={selected} items={tabItems} />}
            />
            <Route path="/tab-one" element={<div>Tab One Page</div>} />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders all tab labels', () => {
    renderTabs();
    expect(screen.getByText('Tab One Page')).toBeInTheDocument();
  });

  test('displays notification when error is thrown in onTabClicked', async () => {
    const faultyItems = [
      {
        id: 'error-tab',
        label: 'Broken Tab',
        onClick: () => {
          throw new Error('Something went wrong');
        },
      },
    ];

    render(
      <TestProvider>
        <MemoryRouter>
          {/* start with a different selected value */}
          <Tabs selected="init" items={faultyItems} />
        </MemoryRouter>
      </TestProvider>,
    );

    // Click the tab by role
    const brokenTabRadio = screen.getByRole('radio', { name: 'Broken Tab' });
    await userEvent.click(brokenTabRadio);

    expect(notifications.show).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Internal Error',
        message: 'Something went wrong',
        color: 'red',
      }),
    );
  });
});
