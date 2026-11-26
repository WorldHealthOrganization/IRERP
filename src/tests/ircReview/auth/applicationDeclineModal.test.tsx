import { TestProvider } from '@/tests/component/TestProvider';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

import * as useFetchHook from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import { modals } from '@mantine/modals';
import ApplicationDeclineModal from '@pages/auth/ircReview/ApplicationDeclineModal';

// Mock useParams
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: 'irc-id-123' }),
  };
});

// Spy on modals
vi.spyOn(modals, 'close');

// Spy on query client
(vi.spyOn(queryClient, 'refetchQueries') as unknown as Mock).mockImplementation(
  vi.fn(),
);
(
  vi.spyOn(queryClient, 'invalidateQueries') as unknown as Mock
).mockImplementation(vi.fn());

// Mock useFetch
const mutateMock = vi.fn();
(vi.spyOn(useFetchHook, 'default') as unknown as Mock).mockReturnValue({
  mutate: mutateMock,
  isPending: false,
});

describe('ApplicationDeclineModal', () => {
  const renderComponent = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <ApplicationDeclineModal />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders decline modal content', async () => {
    renderComponent();

    expect(await screen.findByText('Confirm Decline')).toBeInTheDocument();
    expect(
      screen.getByText(/You are about to decline this submission/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Add a reason for declining')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Justify decision...'),
    ).toBeInTheDocument();
    expect(screen.getByText('Decline Submission')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  test('fills remarks input and submits the form', async () => {
    renderComponent();

    const textarea = await screen.findByPlaceholderText('Justify decision...');
    fireEvent.change(textarea, {
      target: { value: 'This is not acceptable.' },
    });

    const submitButton = screen.getByRole('button', {
      name: /Decline Submission/i,
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalled();
    });
  });

  test('closes modal when Cancel is clicked', async () => {
    renderComponent();

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('application-decline');
    });
  });

  test('closes modal when close icon is clicked', async () => {
    renderComponent();

    // There are multiple role="button" elements, pick the close one via title or index
    const closeButtons = screen.getAllByRole('button');
    const closeIcon =
      closeButtons.find(
        (btn) =>
          btn.innerHTML.includes('tabler-icon-x') || btn.querySelector('svg'),
      ) || closeButtons[0];

    fireEvent.click(closeIcon);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('application-decline');
    });
  });
});
