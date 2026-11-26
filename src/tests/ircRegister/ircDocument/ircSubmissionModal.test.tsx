import { MantineProvider } from '@mantine/core';
import IrcSubmissionModal from '@pages/auth/ircRegister/ircDocument/ircSubmissionModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';

// Mock useParams and useNavigate
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ type: 'registration' }),
    useNavigate: () => vi.fn(),
  };
});

// Mock useFetch for readiness score
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(() => ({
    data: { data: { score: 5 } },
  })),
}));

// Move patchMock to outer scope so it can be used in tests
const patchMock = vi.fn();

vi.mock('@libs/cax', () => {
  const mountMock = vi.fn();
  const setGlobalSetLoginMock = vi.fn();

  return {
    __esModule: true,
    default: vi.fn(() => ({
      patch: patchMock,
      mount: mountMock,
    })),
    setGlobalSetLogin: setGlobalSetLoginMock,
  };
});

// Mock for toastError
vi.mock('@utils/toastError', () => ({
  __esModule: true,
  default: vi.fn(),
}));

// Mock for modals
vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
  },
}));

// Mock for notifications
vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

// Minimal Redux store mock
const mockStore = {
  getState: () => ({}),
  dispatch: vi.fn(),
  subscribe: () => () => {},
} as unknown as ComponentProps<typeof Provider>['store'];

const queryClient = new QueryClient();

function renderComponent() {
  return render(
    <MantineProvider>
      <Provider store={mockStore}>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>
            <IrcSubmissionModal ircId="123" />
          </MemoryRouter>
        </QueryClientProvider>
      </Provider>
    </MantineProvider>,
  );
}

describe('IrcSubmissionModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    patchMock.mockResolvedValue({
      data: {
        data: {
          is_new_irc: true,
          name: 'Test IRC',
        },
      },
    });
  });

  it('renders both radio cards', () => {
    renderComponent();

    expect(screen.getByText(/Submit application/i)).toBeInTheDocument();
    expect(screen.getByText(/Save and submit Later/i)).toBeInTheDocument();
  });

  it('submits with "Submit application"', async () => {
    renderComponent();

    fireEvent.click(screen.getByText(/Submit application/i));
    fireEvent.click(
      screen.getByRole('button', { name: /Confirm Submission/i }),
    );

    await waitFor(() => {
      expect(patchMock).toHaveBeenCalledWith('/irc/123/', { is_draft: false });
    });
  });

  it('saves as draft with "Save and submit Later"', async () => {
    renderComponent();

    fireEvent.click(screen.getByText(/Save and submit Later/i));
    fireEvent.click(screen.getByRole('button', { name: /Save Progress/i }));

    await waitFor(() => {
      expect(patchMock).toHaveBeenCalledWith('/irc/123/', { is_draft: true });
    });
  });

  // it('disables confirm button if score < 5 and submit is selected', () => {
  //   // Override useFetch mock for this test
  //   const useFetch = require('@hooks/useFetch').default;
  //   useFetch.mockImplementation(() => ({
  //     data: { data: { score: 3 } },
  //   }));

  //   renderComponent();

  //   fireEvent.click(screen.getByText(/Submit application/i));
  //   const button = screen.getByRole('button', { name: /Confirm Submission/i });
  //   expect(button).toBeDisabled();
  // });
});
