import { TestProvider } from '@/tests/component/TestProvider';
import { EnhanaceEditPage } from '@pages/auth/settings/cmsPages/cmsPageModal';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('@hooks/useFetch', () => ({
  default: () => ({
    data: { data: { results: [] } },
    isLoading: false,
  }),
}));
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
describe('CMS Page Component - Basic Rendering', () => {
  it('renders all elements with test IDs and expected text', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <EnhanaceEditPage />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByTestId('cms-page-header')).toBeInTheDocument();

    // Verify content editor
    expect(screen.getByTestId('content-editor')).toBeInTheDocument();

    // Verify action buttons
    expect(screen.getByTestId('save-button')).toBeInTheDocument();
    expect(screen.getByTestId('discard-button')).toBeInTheDocument();
  });

  it('shows create form when no data exists', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <EnhanaceEditPage />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByTestId('content-editor')).toBeInTheDocument();
    expect(screen.queryByTestId('last-updated')).not.toBeInTheDocument();
  });
});
