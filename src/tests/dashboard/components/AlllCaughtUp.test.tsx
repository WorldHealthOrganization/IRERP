import { TestProvider } from '@/tests/component/TestProvider';
import AllCaughtUp from '@pages/auth/dashboard/globalDashboard/component/allCaughtUp';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

describe('All Caught Up Page ', () => {
  const renderAllCAughtUp = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AllCaughtUp />
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('render the title', async () => {
    renderAllCAughtUp();
    expect(
      await screen.findByText("You're all caught up!"),
    ).toBeInTheDocument();
  });
  test('render the desc', async () => {
    renderAllCAughtUp();
    expect(
      await screen.findByText(
        'We’ll notify you when new actions need your attention.',
      ),
    ).toBeInTheDocument();
  });
});
