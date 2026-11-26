import { TestProvider } from '@/tests/component/TestProvider';
import ResearchersRegistry from '@pages/exploreRegistries/ResearcherRegistry';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
describe('Researcher Registry', () => {
  beforeAll(() => {
    vi.setConfig({ testTimeout: 1500000 });
  });
  const renderResearcherRegistry = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <ResearchersRegistry />
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('check title', async () => {
    renderResearcherRegistry();
    expect(await screen.getByText(/exploreRegistry.researcherRegistry.title/i));
  });
});
