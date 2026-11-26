import { AppShell } from '@mantine/core';
import AnnouncementForm from '@pages/auth/announcement/addAnnouncementForm';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('AnnouncementForm Page', () => {
  const renderAnnouncementForm = () =>
    render(
      <MemoryRouter>
        <TestProvider>
          <AppShell>
            <AnnouncementForm />
          </AppShell>
        </TestProvider>
      </MemoryRouter>,
    );

  test('renders announcement form header text', async () => {
    renderAnnouncementForm();

    const header = await screen.findByText(
      /announcement.addAnnouncement.headerText/i,
    );
    expect(header).toBeInTheDocument();
  });
});
