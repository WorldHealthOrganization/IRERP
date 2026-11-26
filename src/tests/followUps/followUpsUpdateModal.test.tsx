import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { modals } from '@mantine/modals';
import FollowUpsUpdateConfirmModal from '@pages/auth/ircReview/ircSummary/components/followup/components/FollowUpsUpdateConfirmModal';
import { render, screen, waitFor } from '@testing-library/react';
import { useParams } from 'react-router-dom';
import { beforeEach, describe, test, vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// Mock dependencies
vi.mock('react-router-dom');
vi.mock('@mantine/modals');
vi.mock('@libs/queryClient');
vi.mock('@hooks/useFetch');

describe('FollowUpsUpdateConfirmModal', () => {
  const mockUseFetch = vi.fn();
  const mockMutateAsync = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock useParams
    (useParams as unknown as Mock).mockReturnValue({ id: '123' });

    // Mock useFetch
    mockMutateAsync.mockResolvedValue({});
    mockUseFetch.mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: false,
    });
    (useFetch as unknown as Mock).mockImplementation(mockUseFetch);

    // Mock queryClient
    (queryClient.refetchQueries as unknown as Mock).mockResolvedValue(
      undefined,
    );

    // Mock modals
    (modals.close as unknown as Mock).mockImplementation(() => {});
  });

  const renderComponent = (props = { fieldId: 456 }) => {
    render(
      <TestProvider>
        <FollowUpsUpdateConfirmModal {...props} />
      </TestProvider>,
    );
  };

  test('renders the modal with correct title and messages', () => {
    renderComponent();

    expect(screen.getByText('Ready to Confirm Updates?')).toBeInTheDocument();
    expect(
      screen.getByText('All flagged issues have been updated.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Once submitted, your updates will be sent/i),
    ).toBeInTheDocument();
  });

  test('displays the close button and it works', async () => {
    renderComponent();

    const closeButton = screen.getByRole('button', { name: '' }); // Icon button
    expect(closeButton).toBeInTheDocument();

    closeButton.click();
    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith(
        'follow-ups-update-confirm-modal',
      );
    });
  });

  test('displays the confirm and go back buttons', () => {
    renderComponent();

    expect(
      screen.getByRole('button', { name: 'Confirm Updates' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go Back' })).toBeInTheDocument();
  });

  test('handles confirm button click correctly', async () => {
    renderComponent();

    const confirmButton = screen.getByRole('button', {
      name: 'Confirm Updates',
    });
    confirmButton.click();

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        status: 'resolved',
      });
    });
  });

  test('shows loading state on confirm button during mutation', () => {
    mockUseFetch.mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: true,
    });

    renderComponent();

    const confirmButton = screen.getByRole('button', {
      name: 'Confirm Updates',
    });
    expect(confirmButton).toHaveAttribute('data-loading');
  });

  test('handles go back button click', async () => {
    renderComponent();

    const goBackButton = screen.getByRole('button', { name: 'Go Back' });
    goBackButton.click();

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith(
        'follow-ups-update-confirm-modal',
      );
    });
  });

  test('uses correct API endpoint with fieldId and irc id', () => {
    renderComponent({ fieldId: 789 });

    expect(useFetch).toHaveBeenCalledWith(
      '/irc/followups/789/?irc=123',
      'patch',
      expect.any(Object),
    );
  });
});
