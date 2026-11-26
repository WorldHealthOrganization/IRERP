import { TestProvider } from '@/tests/component/TestProvider';
import ProtocolModule from '@pages/auth/assignedProtocols/protocolModule';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
//when data is not comming from the backend test case...
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('dashboard page', () => {
  const renderProtocolModule = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <ProtocolModule />
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('protocols title check ', async () => {
    renderProtocolModule();

    expect(
      await screen.findByText('Protocols module coming soon'),
    ).toBeInTheDocument();
  });
  test('protocols desc check', async () => {
    renderProtocolModule();

    expect(
      await screen.findByText(
        'You’ll soon be able to view, submit, and track research protocols directly from your dashboard.',
      ),
    ).toBeInTheDocument();
  });
  test('protocols sub desc check', async () => {
    renderProtocolModule();

    expect(
      await screen.findByText('We will notify you when this module goes live.'),
    ).toBeInTheDocument();
  });
});
