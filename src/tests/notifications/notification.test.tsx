import Notification from '@/layouts/auth/components/NotificationMenu/components/Notification';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('Notification component', () => {
  const mockSetOpened = vi.fn();

  const renderNotification = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          {/* <Notification setOpened={mockSetOpened} /> */}
          <Notification setOpened={mockSetOpened} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders title', async () => {
    renderNotification();
    expect(await screen.findByText('Notifications')).toBeInTheDocument();
  });

  test('renders close icon and triggers setOpened(false)', async () => {
    renderNotification();
    const closeBtn = await screen.findByTestId('action-icon');
    fireEvent.click(closeBtn);
    expect(mockSetOpened).toHaveBeenCalledWith(false);
  });

  test('renders NotificationTab child component', async () => {
    renderNotification();
    expect(screen.getByText(/Notifications/i)).toBeInTheDocument();
  });

  test('View all links to the notifications page and closes the menu', async () => {
    renderNotification();
    const link = await screen.findByTestId('view-all-notifications');
    expect(link).toHaveAttribute('href', '/auth/notifications');
    fireEvent.click(link);
    expect(mockSetOpened).toHaveBeenCalledWith(false);
  });
});
