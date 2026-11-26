import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  MemoryRouter,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { Mock, vi } from 'vitest';

import * as useAppSettings from '@hooks/useAppSettings';
import IRCFormHeader from '@pages/auth/ircRegister/IRCFormHeader';
import {
  formSubmitter,
  handleSaveChangesIRCForm,
  ircFormRouteAndFormMap,
} from '@pages/auth/ircRegister/utils/utils';
import * as toastErrorModule from '@utils/toastError';

// Assuming TestProvider wraps Redux Provider, QueryClientProvider, MantineProvider, etc.
import { AppShell } from '@mantine/core';
import { TestProvider } from '../component/TestProvider';

// --- Mock react-router-dom hooks ---
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: vi.fn(),
    useNavigate: vi.fn(),
    useSearchParams: vi.fn(),
  };
});

// --- Mock toastError ---
vi.mock('@utils/toastError', () => ({
  default: vi.fn(),
}));

// --- Mock useAppSettings ---
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: vi.fn(),
}));

// --- Mock utils functions ---
vi.mock('@pages/auth/ircRegister/utils/utils', () => ({
  handleSaveChangesIRCForm: vi.fn(),
  formSubmitter: vi.fn(),
  ircFormRouteAndFormMap: vi.fn(),
  ircFormRoutes: {},
}));

describe('IRCFormHeader', () => {
  const mockNavigate = vi.fn();
  const mockSearchParams = new URLSearchParams();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock router hooks
    (useParams as unknown as Mock).mockReturnValue({
      type: 'update',
      step: 'step1',
    });
    (useNavigate as unknown as Mock).mockReturnValue(mockNavigate);
    (useSearchParams as unknown as Mock).mockReturnValue([
      mockSearchParams,
      vi.fn(),
    ]);

    // Mock platform settings
    (useAppSettings.usePlatformSettings as Mock).mockReturnValue({
      settings: { erc_name: 'IRC' },
    });

    // Mock utils functions with default resolved values
    (handleSaveChangesIRCForm as Mock).mockResolvedValue(true);
    (formSubmitter as Mock).mockResolvedValue(true);
    (ircFormRouteAndFormMap as Mock).mockReturnValue({ data: {} });
  });

  // it('renders IRC name in header based on type param', () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <AppShell>
  //           <IRCFormHeader />
  //         </AppShell>
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   // Since type = 'update', name comes from myActiveIrc in your mocked store inside TestProvider
  //   expect(screen.getByText(/Active IRC/i)).toBeInTheDocument();
  // });

  // it('calls handleSaveChangesIRCForm on save changes button click when type is update', async () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <AppShell>
  //           <IRCFormHeader />
  //         </AppShell>
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   const button = screen.getByRole('button', { name: /save changes/i });
  //   fireEvent.click(button);

  //   await waitFor(() => {
  //     expect(handleSaveChangesIRCForm).toHaveBeenCalled();
  //     // Since searchParams.get('id') is null by default, navigate will be called with 'null'
  //     expect(mockNavigate).toHaveBeenCalledWith('/auth/irc/null/summary');
  //   });
  // });

  it('shows loading state when submitting', async () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <IRCFormHeader />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );

    const button = screen.getByRole('button', { name: /save changes/i });
    fireEvent.click(button);

    expect(button).toBeDisabled();

    await waitFor(() => {
      expect(handleSaveChangesIRCForm).toHaveBeenCalled();
    });
  });

  it('calls toastError on submit error', async () => {
    (handleSaveChangesIRCForm as Mock).mockRejectedValueOnce(new Error('fail'));

    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <IRCFormHeader />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );

    const button = screen.getByRole('button', { name: /save changes/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(toastErrorModule.default).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'fail',
        }),
      );
    });
  });

  it('navigates to dashboard when save & exit button clicked for other types', async () => {
    (useParams as unknown as Mock).mockReturnValue({
      type: 'onboard',
      step: 'step1',
    });

    (formSubmitter as Mock).mockResolvedValue(true);

    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <IRCFormHeader />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );

    const button = screen.getByRole('button', { name: /save & exit/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(formSubmitter).toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith('/auth/dashboard');
    });
  });
});
