import VerifyPasswordReset from '@pages/verifyPasswordReset';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from './component/TestProvider';
describe('Verify Password reset page', () => {
  const renderVerifyPasswordReset = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <VerifyPasswordReset />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('check title', async () => {
    renderVerifyPasswordReset();
    screen.debug();
    expect(
      await screen.findByText(/verifyPasswordReset.title/i),
    ).toBeInTheDocument();
  });
  test('check label', async () => {
    renderVerifyPasswordReset();
    screen.debug();
    expect(
      await screen.findByLabelText(/verifyPasswordReset.createpassword/i),
    ).toBeInTheDocument();
  });

  test('submit button', async () => {
    renderVerifyPasswordReset();
    const button = await screen.findByTestId('submit-button');
    expect(button).toBeInTheDocument();
  });
});
