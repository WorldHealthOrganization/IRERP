import { TestProvider } from '@/tests/component/TestProvider';
import ReviewAndApprovalFields from '@pages/auth/protocols/forms/components/reviewAndApproval';
import { render, screen } from '@testing-library/react';
import { test } from 'vitest';

describe('ReviewAndApprovalFields', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <ReviewAndApprovalFields />
      </TestProvider>,
    );
  test('render title', () => {
    renderComponent();
    expect(screen.getByText('Review and Approval')).toBeInTheDocument();
  });
  test('render description', () => {
    renderComponent();
    expect(
      screen.getByText(
        'Help us understand the scope and purpose of your research. This summary information helps reviewers assess your protocol and supports national-level research analytics.',
      ),
    ).toBeInTheDocument();
  });
});
