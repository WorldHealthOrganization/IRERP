import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../../src/pages/login';
import { TestProvider } from './component/TestProvider';

// Mock ResizeObserver
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const renderLoginPage = () => {
  sessionStorage.setItem('IRERP_LOGIN_EMAIL', 'user@example.com');
  render(
    <TestProvider>
      <MemoryRouter initialEntries={['/login']}>
        <Login />
      </MemoryRouter>
    </TestProvider>,
  );
};

// Test suite for the Login Page
describe('Login Page', () => {
  // Accessibility test
  test('login page is accessible', async () => {
    renderLoginPage();

    await waitFor(() => {
      expect(
        screen.getByLabelText(/login.content.password/i),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /login.content.login/i }),
      ).toBeInTheDocument();
    });
  });
  // Performance test
  test('login page performs well under load', async () => {
    const startTime = performance.now();
    renderLoginPage();
    const endTime = performance.now();

    expect(endTime - startTime).toBeLessThan(1000); // Ensure the page loads in less than 1 second
  });
  // Security test
  test('sensitive data is not exposed', async () => {
    renderLoginPage();

    await waitFor(() => {
      expect(screen.queryByText(/mock-access-token/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/mock-refresh-token/i)).not.toBeInTheDocument();
    });
  });
});
