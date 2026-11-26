import NotificationIcon from '@/layouts/auth/components/NotificationMenu/components/NotificationIcon';
import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Helper to render the icon component
const renderNotificationIcon = (icon: string) => {
  render(
    <TestProvider>
      <MemoryRouter>
        <NotificationIcon icon={icon} />
      </MemoryRouter>
    </TestProvider>,
  );
};

describe('NotificationIcon component', () => {
  test('renders default icon when icon prop is empty', () => {
    renderNotificationIcon('');
    expect(screen.getByTestId('tabler-icon-notification')).toBeInTheDocument();
  });
  test('renders alert icon when icon="alert"', () => {
    renderNotificationIcon('alert');
    expect(screen.getByTestId('tabler-icon-alert')).toBeInTheDocument();
  });
  test('renders check icon when icon="check"', () => {
    renderNotificationIcon('check');
    expect(screen.getByTestId('tabler-icon-check')).toBeInTheDocument();
  });

  test('renders mail icon when icon="mail"', () => {
    renderNotificationIcon('mail');
    expect(screen.getByTestId('tabler-icon-mail')).toBeInTheDocument();
  });

  test('renders fallback when unknown icon is passed', () => {
    renderNotificationIcon('unknown-icon');
    expect(screen.getByTestId('tabler-icon-unknown-icon')).toBeInTheDocument();
  });
});
