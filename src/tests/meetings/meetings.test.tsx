import Meeting from '@pages/auth/meetings';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

const mockUseProtocols = vi.fn();
vi.mock('@pages/auth/meetings/hooks/useProtocols', () => ({
  default: (...args: unknown[]) => mockUseProtocols(...args),
}));

vi.mock('@pages/auth/meetings/meetingsTable', () => ({
  MeetingsTable: () => <div data-testid="meetings-table" />,
}));

const withResults = (results: unknown[]) => ({
  data: { data: { data: { results } } },
});

describe('Meetings Page', () => {
  const renderMeetings = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Meeting />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders the page title', () => {
    mockUseProtocols.mockReturnValue(withResults([]));
    renderMeetings();

    expect(screen.getByText('Meeting Management')).toBeInTheDocument();
  });

  test('shows the empty state when no meetings are scheduled', () => {
    mockUseProtocols.mockReturnValue(withResults([]));
    renderMeetings();

    expect(screen.getByText('No scheduled meetings')).toBeInTheDocument();
    expect(screen.queryByTestId('meetings-table')).not.toBeInTheDocument();
  });

  test('shows the meetings table when meetings exist', () => {
    mockUseProtocols.mockReturnValue(withResults([{ id: 1 }]));
    renderMeetings();

    expect(screen.getByTestId('meetings-table')).toBeInTheDocument();
  });
});
