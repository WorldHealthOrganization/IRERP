import { TestProvider } from '@/tests/component/TestProvider';
import * as useAppSettingsModule from '@hooks/useAppSettings';
import ExploreRegistries from '@pages/exploreRegistries';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock usePlatformSettings to provide fake settings
vi.mock('@hooks/useAppSettings', async () => {
  const original = await vi.importActual<typeof useAppSettingsModule>(
    '@hooks/useAppSettings',
  );
  return {
    ...original,
    usePlatformSettings: () => ({
      settings: {
        erc_name: 'ERC',
      },
    }),
  };
});
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('ExploreRegistries Page', () => {
  const renderWithRouter = (route = '/explore/123/irc-registry') => {
    render(
      <TestProvider>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route path="/explore/:id/:type" element={<ExploreRegistries />}>
              <Route index element={<div>Mock Outlet Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders default active tab and content', () => {
    renderWithRouter();
    expect(
      screen.getByText('exploreRegistry.ircRegistry.tabTitle'),
    ).toBeInTheDocument();
    expect(screen.getByText('Mock Outlet Content')).toBeInTheDocument();
  });

  test('shows all tab labels', () => {
    renderWithRouter();
    expect(
      screen.getByText('exploreRegistry.ircRegistry.tabTitle'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('exploreRegistry.memberRegistry.tabTitle'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('exploreRegistry.institute.tabTitle'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('exploreRegistry.researcherRegistry.tabTitle'),
    ).toBeInTheDocument();
  });
});
