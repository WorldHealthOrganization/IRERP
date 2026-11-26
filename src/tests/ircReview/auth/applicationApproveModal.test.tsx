import { TestProvider } from '@/tests/component/TestProvider';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

import * as useFetchHook from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { modals } from '@mantine/modals';
import ApplicationApproveModal from '@pages/auth/ircReview/ApplicationApproveModal';

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: '123' }),
  };
});
vi.spyOn(modals, 'close');
(vi.spyOn(queryClient, 'refetchQueries') as unknown as Mock).mockImplementation(
  vi.fn(),
);

const mutateMock = vi.fn();

(vi.spyOn(useFetchHook, 'default') as unknown as Mock).mockImplementation(
  () => ({
    mutate: mutateMock,
    isPending: false,
  }),
);

describe('ApplicationApproveModal', () => {
  const renderModal = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <ApplicationApproveModal />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders modal with texts', async () => {
    renderModal();

    expect(await screen.findByTestId('approve-modal')).toBeInTheDocument();
    expect(await screen.findByTestId('modal-title')).toHaveTextContent(
      'Confirm Approval',
    );
    expect(
      await screen.findByTestId('approve-description-1'),
    ).toBeInTheDocument();
    expect(
      await screen.findByTestId('approve-description-2'),
    ).toBeInTheDocument();
  });

  test('calls mutate when Approve Submission is clicked', async () => {
    renderModal();

    const button = await screen.findByTestId('approve-button');
    fireEvent.click(button);

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalled();
    });
  });

  test('closes modal when Review Submission is clicked', async () => {
    renderModal();

    const reviewButton = await screen.findByTestId('review-button');
    fireEvent.click(reviewButton);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('application-approve');
    });
  });

  test('closes modal when close icon is clicked', async () => {
    renderModal();

    const closeIcon = await screen.findByTestId('close-icon');
    fireEvent.click(closeIcon);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('application-approve');
    });
  });
});
