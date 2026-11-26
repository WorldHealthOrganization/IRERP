import { AppShell } from '@mantine/core';
import IrcMembership from '@pages/auth/ircRegister/ircMembership';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('Irc Membership Page', () => {
  const renderIrcMembershipPage = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <IrcMembership />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('check title', async () => {
    renderIrcMembershipPage();
    expect(await screen.findByText('Membership')).toBeInTheDocument();
  });

  test('add member button', async () => {
    renderIrcMembershipPage();
    const button = await screen.findByTestId('add-member-button');
    expect(button).toBeInTheDocument();
  });
  test('irc divider', async () => {
    renderIrcMembershipPage();
    const button = await screen.findByTestId('irc-divider');
    expect(button).toBeInTheDocument();
  });
});
