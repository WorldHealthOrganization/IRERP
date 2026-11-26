import { TestProvider } from '@/tests/component/TestProvider';
import IrcRenewalStatus from '@pages/auth/ircReview/ircSummary/components/adminAction/components/active/renewal/components/ircRenewalStatus';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock Redux state
vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...actual,
    useSelector: vi.fn().mockReturnValue({
      commitment_letter: ['file.pdf'],
      payment_proof: ['receipt.pdf'],
      id: '123',
    }),
  };
});

// Mock react-router-dom useParams
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useParams: () => ({ id: '123' }),
    Link: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a {...props} />
    ),
  };
});

describe('IrcRenewalStatus Component', () => {
  const renderIrcRenewalStatus = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <IrcRenewalStatus />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders renewal title', async () => {
    renderIrcRenewalStatus();

    expect(
      await screen.findByText(/IRC Renewal In Progress/i),
    ).toBeInTheDocument();
  });
  test('renders renewal desc', async () => {
    renderIrcRenewalStatus();

    expect(
      await screen.findByText(
        /Our IRC is currently within its renewal window. To maintain your active status and avoid disruption to submissions or operations, please complete the following renewal steps/i,
      ),
    ).toBeInTheDocument();
  });
  test('shows "Ready for Renewal Submission" message when prerequisites are met', async () => {
    renderIrcRenewalStatus();

    expect(
      await screen.findByText(/Ready for Renewal Submission/i),
    ).toBeInTheDocument();
  });

  test('renders submit button', async () => {
    renderIrcRenewalStatus();
    const button = await screen.findByTestId('submit-renewal-button');
    expect(button).toBeInTheDocument();
    expect(button).not.toBeDisabled();
  });
});
