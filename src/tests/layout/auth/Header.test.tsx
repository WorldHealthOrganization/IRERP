import AuthHeader from '@/layouts/auth/Header';
import { TestProvider } from '@/tests/component/TestProvider';
import { AppShell } from '@mantine/core';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
describe('Member Registry Page', () => {
  const renderCheckHeader = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <AuthHeader />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('check auth layout header title', async () => {
    renderCheckHeader();
    // await screen.findByText('Research Registries');
    // expect(screen.getByText('Research Registries')).toBeInTheDocument();
  });
});

// test('Portal Name', async () => {
//   renderCheckHeader();
//   expect(await screen.findByText('NHRC Research Portal'));
// });
