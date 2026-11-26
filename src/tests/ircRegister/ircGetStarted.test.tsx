import { AppShell } from '@mantine/core';
import IrcGetStarted from '@pages/auth/ircRegister/ircGetStarted';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

describe('Irc Get Started', () => {
  const renderIrcGetStarted = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <IrcGetStarted />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('check title', async () => {
    renderIrcGetStarted();
    expect(
      await screen.findByText('What would you like to do?'),
    ).toBeInTheDocument();
  });
  test('check desc', async () => {
    renderIrcGetStarted();
    expect(
      await screen.findByText(
        'Choose the option that best matches your current needs. Selecting this will tailor the form fields to your specific requirements.',
      ),
    ).toBeInTheDocument();
  });
  test('check footer content', async () => {
    renderIrcGetStarted();
    expect(screen.findByTestId('footer-component'));
  });
  // test('Image check', async () => {
  //   renderIrcGetStarted();
  //   const image = screen.getByTestId('option-image');
  //   expect(image).toBeVisible();
  // });
});
