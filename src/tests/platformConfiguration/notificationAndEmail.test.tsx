// tests/NotificationEmailContainer.test.tsx
import queryClient from '@libs/queryClient';
import NotificationEmailContainer from '@pages/auth/settings/platformConfig/components/NotificationEmail';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

global.ResizeObserver = ResizeObserver;

// Mock notifications
vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

// Mock queryClient functions to avoid real network requests
(vi.spyOn(queryClient, 'ensureQueryData') as unknown as Mock).mockResolvedValue(
  undefined,
);
(vi.spyOn(queryClient, 'refetchQueries') as unknown as Mock).mockResolvedValue(
  undefined,
);

describe('NotificationEmailContainer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the form and its basic elements', async () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <NotificationEmailContainer />
        </MemoryRouter>
      </TestProvider>,
    );

    // Wait for the input to appear (since it loads data async)
    const input = await screen.findByPlaceholderText('no-reply@example.org');
    expect(input).toBeInTheDocument();

    // Check buttons exist
    expect(
      screen.getByRole('button', { name: /discard/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
  });

  it('enables save button after input change', async () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <NotificationEmailContainer />
        </MemoryRouter>
      </TestProvider>,
    );

    const input = await screen.findByPlaceholderText('no-reply@example.org');
    const saveBtn = screen.getByRole('button', { name: /save/i });

    expect(saveBtn).toBeDisabled();

    fireEvent.change(input, { target: { value: 'test@example.com' } });

    await waitFor(() => {
      expect(saveBtn).toBeEnabled();
    });
  });

  // it('shows notification on successful submission', async () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <NotificationEmailContainer />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   const input = await screen.findByPlaceholderText(
  //     'no-reply@example.org',
  //   );
  //   fireEvent.change(input, { target: { value: 'test@example.com' } });

  //   const saveBtn = screen.getByRole('button', { name: /save/i });

  //   fireEvent.click(saveBtn);

  //   // Wait for notification to be called
  //   await waitFor(() => {
  //     expect(notifications.show).toHaveBeenCalledWith(
  //       expect.objectContaining({
  //         id: 'app-setting-success',
  //         color: 'green',
  //         title: 'Success!',
  //       }),
  //     );
  //   });
  // });
});
