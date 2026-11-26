import { AppShell } from '@mantine/core';
import SupportingDocumentsForm from '@pages/auth/ircRegister/ircDocument';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('irc Supporting documents', () => {
  const renderIrcSupportingDocuments = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <SupportingDocumentsForm />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('check title', async () => {
    renderIrcSupportingDocuments();
    expect(
      await screen.findByText(/ircRegisterDocument.title/i),
    ).toBeInTheDocument();
  });

  test('documents divider', async () => {
    renderIrcSupportingDocuments();
    const button = await screen.findByTestId('documents-divider');
    expect(button).toBeInTheDocument();
  });

  test('footer Component', async () => {
    renderIrcSupportingDocuments();
    const footer = await screen.findByTestId('footer-component');
    expect(footer).toBeInTheDocument();
  });
});
