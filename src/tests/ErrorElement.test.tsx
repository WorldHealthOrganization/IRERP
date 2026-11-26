import ErrorElement from '@pages/errorElement';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from './component/TestProvider';

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useRouteError: () => ({ message: 'Test error' }),
  };
});

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('Error Element Page', () => {
  const renderErrorElementPage = (isNotFound = false) => {
    render(
      <TestProvider>
        <MemoryRouter>
          <ErrorElement isNotFound={isNotFound} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders 404 error when isNotFound is true', async () => {
    renderErrorElementPage(true);
    expect(await screen.findByText('404')).toBeInTheDocument();
  });

  test('renders fallback error message when isNotFound is false', () => {
    renderErrorElementPage();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText(/Test error/)).toBeInTheDocument();
  });
});
