import ProtocolModule from '@pages/auth/assignedProtocols/protocolModule';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

describe('ProtocolModule component', () => {
  const renderProtocolModule = (props = {}) => {
    render(
      <TestProvider>
        <MemoryRouter>
          <ProtocolModule {...props} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders default Protocol module content', async () => {
    renderProtocolModule();

    const wrapper = await screen.findByTestId('protocol-module');
    expect(wrapper).toBeInTheDocument();

    expect(
      screen.getByText(/Protocols module coming soon/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /You’ll soon be able to view, submit, and track research protocols/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/We will notify you when this module goes live/i),
    ).toBeInTheDocument();
  });

  test('renders Meeting module content when `mettingPanel` is true', async () => {
    renderProtocolModule({ mettingPanel: true });

    expect(
      await screen.findByText(/Meetings module coming soon/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /You’ll soon be able to view, submit, and track meetings data/i,
      ),
    ).toBeInTheDocument();
  });
});
