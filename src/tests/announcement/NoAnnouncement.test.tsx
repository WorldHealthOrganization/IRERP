import { TestProvider } from '@/tests/component/TestProvider';
import NoAnnouncements from '@pages/auth/announcement/components/NoAnnouncements';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('No Announcement  page', () => {
  const renderNoAnnouncement = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <NoAnnouncements />
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('No announcement title ', async () => {
    renderNoAnnouncement();
    expect(
      await screen.findByText('No announcements yet.'),
    ).toBeInTheDocument();
  });
  test('No announcement desc ', async () => {
    renderNoAnnouncement();
    expect(
      await screen.findByText('Stay tuned for updates!'),
    ).toBeInTheDocument();
  });
});
