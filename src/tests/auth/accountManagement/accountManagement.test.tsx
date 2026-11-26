import { TestProvider } from '@/tests/component/TestProvider';
import { AppShell } from '@mantine/core';
import AccountManagement from '@pages/auth/accountManagement';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

describe('AccountManagement Page', () => {
  const renderAccountManagement = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <AccountManagement />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders title "Account Management"', async () => {
    renderAccountManagement();
    expect(await screen.findByText(/Account Management/i)).toBeInTheDocument();
  });

  test('renders "Change Password" heading', async () => {
    renderAccountManagement();
    expect(await screen.findByText(/Change Password/i)).toBeInTheDocument();
  });

  test('renders email field', async () => {
    renderAccountManagement();
    expect(
      await screen.findByLabelText(/accountManagement.email/i),
    ).toBeInTheDocument();
  });

  test('renders current password input', async () => {
    renderAccountManagement();
    expect(
      await screen.findByLabelText(/accountManagement.currentPassword/i),
    ).toBeInTheDocument();
  });

  test('renders new password input', async () => {
    renderAccountManagement();
    expect(
      await screen.findByLabelText(/accountManagement.newPassword/i),
    ).toBeInTheDocument();
  });

  test('renders confirm password input', async () => {
    renderAccountManagement();
    expect(
      await screen.findByLabelText(/accountManagement.confirmPassword/i),
    ).toBeInTheDocument();
  });

  test('renders submit button', async () => {
    renderAccountManagement();
    expect(
      await screen.findByRole('button', {
        name: /accountManagement.buttonLabel/i,
      }),
    ).toBeInTheDocument();
  });

  test('renders "Back" button with correct route', async () => {
    renderAccountManagement();
    const backButton = await screen.findByRole('link', { name: /Back/i });
    expect(backButton).toHaveAttribute('href', '/auth/dashboard');
  });
});
