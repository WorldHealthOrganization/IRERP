import ForgotPassword from '@pages/forgotPassword';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from './component/TestProvider';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('Forgot password page', () => {
  const renderForgotPassword = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('check title', async () => {
    renderForgotPassword();
    expect(await screen.findByText('Forgot Your Password?'));
  });

  test('check description', async () => {
    renderForgotPassword();
    expect(
      await screen.findByText(
        "Don't worry, we'll send you a link to reset your password.",
      ),
    );
  });

  test('reset button', async () => {
    renderForgotPassword();
    const button = await screen.findByTestId('forgot-password-submit-button');
    expect(button).toBeInTheDocument();
  });
});
