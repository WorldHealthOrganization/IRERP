import { TestProvider } from '@/tests/component/TestProvider';
import DeactivateStatus from '@pages/auth/ircReview/ircSummary/components/reviewStatus/components/deactivateStatus';
import { render, screen } from '@testing-library/react';
import { describe, it } from 'vitest';

describe('<DeactivateStatus />', () => {
  it('renders all expected elements', () => {
    render(
      <TestProvider>
        <DeactivateStatus />
      </TestProvider>,
    );

    // Check image by alt text
    expect(screen.getByAltText('IRC Deactivated')).toBeInTheDocument();

    // Main title
    expect(screen.getByText('IRC Deactivated')).toBeInTheDocument();

    // First paragraph
    expect(
      screen.getByText(
        /This IRC has been marked as deactivated. All relevent members have been notified./i,
      ),
    ).toBeInTheDocument();

    // Second paragraph
    expect(
      screen.getByText(
        /This action has been logged in the system and the IRC has been moved to the deactivated IRC registry./i,
      ),
    ).toBeInTheDocument();
  });
});
