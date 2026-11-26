import { TestProvider } from '@/tests/component/TestProvider';
import TrainingCertificate from '@pages/auth/settings/tranings';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom'; // ✅ Import this
import { vi } from 'vitest';

// ...your existing mocks remain unchanged...
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
describe('TrainingCertificate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders breadcrumbs and list', () => {
    render(
      <MemoryRouter>
        <TestProvider>
          <TrainingCertificate />
        </TestProvider>
      </MemoryRouter>,
    );
    expect(screen.getByText('Fields Settings')).toBeInTheDocument();
    expect(screen.getAllByText('Training Certificate').length).toBeGreaterThan(
      0,
    );
  });
});
