import DynamicNotification from '@pages/auth/settings/platformConfig/components/dynamic-notification';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
// Mock Sidebar and DynamicNotificationTable components
vi.mock('@pages/auth/settings/platformConfig/components/Sidebar', () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="mock-sidebar">{children}</div>
  ),
}));
vi.mock(
  '@pages/auth/settings/platformConfig/components/dynamic-notification/components/DynamicNotificationTable',
  () => ({
    default: () => (
      <div data-testid="mock-notification-table">Notification Table</div>
    ),
  }),
);

describe('DynamicNotification Component', () => {
  const renderDynamicNotification = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <DynamicNotification />
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('renders Sidebar ', () => {
    renderDynamicNotification();
    expect(screen.getByTestId('mock-sidebar')).toBeInTheDocument();
  });
  test('renders Notification Table', () => {
    renderDynamicNotification();
    expect(screen.getByTestId('mock-notification-table')).toBeInTheDocument();
    expect(screen.getByText('Notification Table')).toBeInTheDocument();
  });
});
