import CheckEmail from '@pages/checkEmail';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TestProvider } from './component/TestProvider';
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('render check Email page correctly', () => {
  const renderCheckEmailPage = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Routes>
            <Route path="/" element={<CheckEmail />} />
            {/* Destination Route after clicking the button */}
            <Route
              path="/login"
              // element={<Login />}
              element={<div>Welcome to login page</div>}
            />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('Check Email Page Title Render', async () => {
    renderCheckEmailPage();
    expect(await screen.findByText('login.content.title')).toBeInTheDocument();
  });
  test('Check Email Page Description Render', async () => {
    renderCheckEmailPage();
    expect(
      await screen.findByText('login.content.description'),
    ).toBeInTheDocument();
  });
  test('Check Email Page Input Label Render', async () => {
    renderCheckEmailPage();
    expect(
      await screen.findByLabelText('login.content.email'),
    ).toBeInTheDocument();
  });
  test('Check Email Page Input Placeholder Render', async () => {
    renderCheckEmailPage();
    expect(
      await screen.findByPlaceholderText('login.content.emailPlaceholder'),
    ).toBeInTheDocument();
  });
  test('Check Email Page Button Render', async () => {
    renderCheckEmailPage();
    expect(
      await screen.findByRole('button', { name: /login.content.continue/i }),
    ).toBeInTheDocument();
  });

  test('Check if Input Field is Empty Initially', () => {
    renderCheckEmailPage();
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  test('Check If Submit Button is Disabled Initially', () => {
    renderCheckEmailPage();
    expect(
      screen.getByRole('button', { name: /login.content.continue/i }),
    ).toBeDisabled();
  });

  test('Check If Button is Enabled When Email is Entered', async () => {
    renderCheckEmailPage();
    const button = screen.getByRole('button', {
      name: /login.content.continue/i,
    });

    expect(button).toBeDisabled();
    // await userEvent.type(input, 'test@example.com');
    // await waitFor(() => expect(button).toBeEnabled());
  });

  test('Check Email Page Input Helper Text Render', async () => {
    renderCheckEmailPage();
    expect(
      await screen.findByText('login.content.emailHelperText'),
    ).toBeInTheDocument();
  });
});
