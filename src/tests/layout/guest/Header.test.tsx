import GuestHeader from '@/layouts/guest/Header';
import { TestProvider } from '@/tests/component/TestProvider';
import { AppShell } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

describe('Auth header Page', () => {
  const renderAuthHeader = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <GuestHeader />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('render the ethics committees registry link', async () => {
    renderAuthHeader();
    expect(await screen.findByText('Ethics Committees')).toBeInTheDocument();
  });
  test('render News & Announcements', async () => {
    renderAuthHeader();
    expect(await screen.findByText('News & Announcements')).toBeInTheDocument();
  });
  test('render Button Text ', async () => {
    renderAuthHeader();
    expect(
      await screen.findByText(/homepage.login_signup/i),
    ).toBeInTheDocument();
  });
});
