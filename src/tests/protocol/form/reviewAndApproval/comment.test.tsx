import { TestProvider } from '@/tests/component/TestProvider';
import { Comments } from '@pages/auth/protocols/forms/components/reviewAndApproval/components/comment';
import { render, screen } from '@testing-library/react';
import { test } from 'vitest';

describe('Comments', () => {
  const renderComponent = () => {
    return render(
      <TestProvider>
        <Comments />
      </TestProvider>,
    );
  };
  test('render title', () => {
    renderComponent();
    screen.debug();
    expect(screen.getByText('Comments')).toBeInTheDocument();
  });
  test('render description', () => {
    renderComponent();
    expect(
      screen.getByText(
        "Provide any additional comments or explanations about the changes you've made to address the reviewer feedback.",
      ),
    ).toBeInTheDocument();
  });
});
