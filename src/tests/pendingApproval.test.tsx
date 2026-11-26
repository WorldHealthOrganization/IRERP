import { TestProvider } from '@/tests/component/TestProvider';
import PendingApprovalIrc from '@pages/auth/ircReview/ircSummary/components/adminAction/components/pendingApproval';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

describe('PendingApprovalIrc Component', () => {
  const renderPendingApprovalIrc = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PendingApprovalIrc />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('cheking title', async () => {
    renderPendingApprovalIrc();

    // You may adjust this based on what's rendered when no follow-ups or validations are present
    expect(await screen.findByText(/Pending Approval/i)).toBeInTheDocument();
  });
  test('checking desc', async () => {
    renderPendingApprovalIrc();

    // You may adjust this based on what's rendered when no follow-ups or validations are present
    expect(
      screen.getByText(/There are no unresolved flagged items/i),
    ).toBeInTheDocument();
  });

  // Add more tests based on visible fallback UI
  // e.g., if "Pending Actions" title shows up with mock followUps,
  // you'd mock the hooks and assert that here
});
