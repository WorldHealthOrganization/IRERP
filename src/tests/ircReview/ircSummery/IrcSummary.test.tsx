import { TestProvider } from '@/tests/component/TestProvider';
import IrcSummary from '@pages/auth/ircReview/ircSummary';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock child components
vi.mock(
  '@pages/auth/ircReview/ircSummary/components/activityTimeline/index',
  () => ({
    default: () => <div data-testid="activity-timeline">Mocked Timeline</div>,
  }),
);

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/IrcApplicationAction/index',
  () => ({
    default: () => (
      <div data-testid="irc-application-action">Mocked Action</div>
    ),
  }),
);

describe('IrcSummary', () => {
  test('renders ActivityTimeline  inside Grid layout', () => {
    render(
      <TestProvider>
        <IrcSummary />
      </TestProvider>,
    );

    expect(screen.getByTestId('activity-timeline')).toBeInTheDocument();
    expect(screen.getByTestId('irc-application-action')).toBeInTheDocument();
  });
  test('renders IrcApplicationAction inside Grid layout', () => {
    render(
      <TestProvider>
        <IrcSummary />
      </TestProvider>,
    );

    expect(screen.getByTestId('irc-application-action')).toBeInTheDocument();
  });
});
