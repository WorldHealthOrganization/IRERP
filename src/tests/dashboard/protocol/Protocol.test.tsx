import { TestProvider } from '@/tests/component/TestProvider';
import Protocol from '@pages/auth/protocols';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
vi.mock('@pages/auth/protocol/protocolModule', () => ({
  __esModule: true,
  default: () => (
    <div data-testid="mock-protocol-module">Mock ProtocolModule</div>
  ),
}));
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('Protocol Component', () => {
  test('renders the container and ProtocolModule', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Protocol />
        </MemoryRouter>
      </TestProvider>,
    );
    const container = screen.getByTestId('mock-protocol-module');
    expect(container).toBeInTheDocument();
  });
});
