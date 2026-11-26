import { TestProvider } from '@/tests/component/TestProvider';
import Institutes from '@pages/exploreRegistries/institutes';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// 👇 Mock ResizeObserver for Mantine
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('Institutes Page', () => {
  const renderInstitutes = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Institutes />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('Check Institute Title', async () => {
    renderInstitutes();
    expect(await screen.getByText(/exploreRegistry.institute.title/i));
  });
});
