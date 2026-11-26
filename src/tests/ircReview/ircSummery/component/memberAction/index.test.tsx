import { TestProvider } from '@/tests/component/TestProvider';
import MemberAction from '@pages/auth/ircReview/ircSummary/components/memberAction';
import { render, screen } from '@testing-library/react';

describe('MemberAction', () => {
  it('renders the IRC approved status', () => {
    render(
      <TestProvider>
        <MemberAction />
      </TestProvider>,
    );
    expect(screen.getByText('IRC Approved')).toBeInTheDocument();
    expect(screen.getByText('Your IRC has been approved.')).toBeInTheDocument();
  });
});
