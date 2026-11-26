import { AppShell } from '@mantine/core';
import IrcDetailsForm from '@pages/auth/ircRegister/IrcDetails';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach } from 'vitest';
import { TestProvider } from '../component/TestProvider';

beforeEach(() => {
  render(
    <TestProvider>
      <MemoryRouter>
        <AppShell>
          <IrcDetailsForm />
        </AppShell>
      </MemoryRouter>
    </TestProvider>,
  );
});

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('IRC Details Form Page', () => {
  test('renders IRC description', async () => {
    expect(
      await screen.findByText(
        /completeIrcRegister.steps.ircDetails.description/i,
      ),
    ).toBeInTheDocument();
  });

  test('renders Research Scope component', async () => {
    expect(await screen.findByTestId('research-scope')).toBeInTheDocument(); // You need to add `data-testid="footer-component"` in your `Footer.tsx`.
  });
  test('renders Address Details component', async () => {
    expect(await screen.findByTestId('address-details')).toBeInTheDocument(); // You need to add `data-testid="footer-component"` in your `Footer.tsx`.
  });
  test('renders Head institute component', async () => {
    expect(await screen.findByTestId('head-institute')).toBeInTheDocument(); // You need to add `data-testid="footer-component"` in your `Footer.tsx`.
  });
  test('Head Institute Title', async () => {
    expect(
      await screen.findByText(
        /completeIrcRegister.steps.ircDetails.primaryContact.title/i,
      ),
    ).toBeInTheDocument(); // You need to add `data-testid="footer-component"` in your `Footer.tsx`.
  });
  test('renders Footer component', async () => {
    expect(await screen.findByTestId('footer-component')).toBeInTheDocument(); // You need to add `data-testid="footer-component"` in your `Footer.tsx`.
  });
});
