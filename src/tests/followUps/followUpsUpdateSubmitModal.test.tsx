import FollowUpsUpdateSubmitModal from '@pages/auth/ircReview/ircSummary/components/followup/components/FollowUpsUpdateSubmitModal';
import { render, screen } from '@testing-library/react';
import { TestProvider } from '../component/TestProvider';

// ... (keep all the mock imports and setup from your original file) ...

describe('FollowUpsUpdateSubmitModal', () => {
  // ... (keep all the beforeEach setup from your original file) ...

  const renderComponent = () => {
    render(
      <TestProvider>
        <FollowUpsUpdateSubmitModal />
      </TestProvider>,
    );
  };

  test('renders the modal with correct content', () => {
    renderComponent();

    expect(screen.getByText('Ready to Submit Updates?')).toBeInTheDocument();
    expect(
      screen.getByText('All flagged issues have been updated.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Once submitted, your updates will be sent/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Submit Updates' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go Back' })).toBeInTheDocument();
  });
});
