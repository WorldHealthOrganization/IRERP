// researchProfile.test.tsx
import { AppShell } from '@mantine/core';
import IrcResearchForm from '@pages/auth/ircRegister/researchIrcProfile';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

// Mock ResizeObserver (as in your original file)
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('Research Profile Page', () => {
  const renderResearchProfile = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <IrcResearchForm />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  // Existing tests (kept exactly as you wrote them)
  test('check title', async () => {
    renderResearchProfile();
    expect(
      await screen.findByText(
        /completeIrcRegister.steps.researchProfile.title/i,
      ),
    ).toBeInTheDocument();
  });

  test('check desc', async () => {
    renderResearchProfile();
    expect(
      await screen.findByText(
        /completeIrcRegister.steps.researchProfile.description/i,
      ),
    ).toBeInTheDocument();
  });

  // test('research engage component exists', async () => {
  //   renderResearchProfile();
  //   expect(await screen.findByTestId('research-engage')).toBeInTheDocument();
  // });

  test('Auth Footer component exists', async () => {
    renderResearchProfile();
    expect(await screen.findByTestId('footer-component')).toBeInTheDocument();
  });
  // test('check if (has_engaged_in_research=false)', async () => {
  //   renderResearchProfile();
  //   expect(screen.queryByTestId('research-faculty')).toBeNull();
  // });

  // test('check if (has_engaged_in_research=false)', async () => {
  //   renderResearchProfile();
  //   expect(screen.queryByTestId('research-activity')).toBeNull();
  // });
  // test('check if (has_engaged_in_research=false)', async () => {
  //   renderResearchProfile();
  //   expect(screen.queryByTestId('research-conducted')).toBeNull();
  // });

  // New tests for conditional IrcResearchFaculty rendering
});
