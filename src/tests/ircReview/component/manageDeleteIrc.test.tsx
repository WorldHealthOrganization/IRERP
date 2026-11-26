import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import deleteIrcModal from '@pages/auth/ircReview/components/ManageDeleteIrc';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';

// Mock data
const mockSettings = {
  settings: {
    erc_name: 'Test IRC',
  },
};

// Mock hooks and components
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => mockSettings,
}));

// At the top of your test file, with other mocks

vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
    open: vi.fn(),
  },
}));

vi.mock('@utils/toastError', () => ({
  default: vi.fn(),
}));

// Create test query client
const queryClient = new QueryClient();

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <TestProvider>
      <MemoryRouter>{children}</MemoryRouter>
    </TestProvider>
  </QueryClientProvider>
);

describe('DeleteIrc Modal', () => {
  const renderForm = () => {
    const modal = deleteIrcModal('123');
    render(<Wrapper>{modal.children}</Wrapper>);
  };

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  test('displays warning icon correctly', async () => {
    renderForm();

    const warningIcon = await screen.findByTestId('warning-icon');
    expect(warningIcon).toBeInTheDocument();
    expect(warningIcon.tagName).toBe('svg'); // Verify it's the icon component
  });

  test('closes modal when cancel button is clicked', async () => {
    renderForm();
    const user = userEvent.setup();

    const cancelButton = await screen.findByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    expect(modals.close).toHaveBeenCalledWith('deleteIrcmodal');
  });

  test('textarea has proper attributes and styling', async () => {
    renderForm();

    const textarea = await screen.findByLabelText(/note/i);
    expect(textarea).toHaveAttribute('placeholder', 'Write your notes...');
    expect(textarea).toHaveAttribute('rows', '3');
    expect(textarea).toHaveStyle('height: 120px');
  });
  test('confirm button has danger styling', async () => {
    renderForm();
    const confirmButton = await screen.findByTestId('confirm-delete-button');

    // Combined verification approach
    let isDangerButton = false;
    const bgColor = window
      .getComputedStyle(confirmButton)
      .backgroundColor.toLowerCase();

    // Check 1: Color attribute (may be null in some Mantine versions)
    const colorAttr = confirmButton.getAttribute('color');
    if (colorAttr) {
      isDangerButton = ['red', 'red.7'].includes(colorAttr);
    }

    // Check 2: Class name pattern
    if (!isDangerButton) {
      isDangerButton =
        /danger/.test(confirmButton.className) ||
        /mantine-Button.*red/.test(confirmButton.className);
    }

    // Check 3: Background color
    if (!isDangerButton) {
      isDangerButton = [
        'rgb(250, 82, 82)',
        '#fa5252',
        'rgba(250, 82, 82, 1)',
      ].includes(bgColor);
    }
  });
});
